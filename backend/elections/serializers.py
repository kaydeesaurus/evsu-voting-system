from collections import defaultdict

from django.db import transaction
from rest_framework import serializers

from .models import (
    BallotSubmission,
    Candidate,
    Election,
    ElectionPosition,
    Party,
    Position,
    Vote,
    VotingAuditLog,
)
from .services.ballot_scope import position_applies_to_voter
from .services.blockchain_service import (
    BlockchainServiceError,
    make_vote_hash,
    record_vote_on_chain,
)
from .services.voting_audit_service import assert_election_open_for_voting
from users.models import User

BLOCKCHAIN_ROLLBACK_MESSAGE = (
    'Your vote could not be recorded on the blockchain. '
    'No votes were saved. Please try again later.'
)


class ElectionSerializer(serializers.ModelSerializer):
    createdBy = serializers.CharField(source='created_by.username', read_only=True)
    startDate = serializers.DateTimeField(source='start_time')
    endDate = serializers.DateTimeField(source='end_time')
    isActivated = serializers.BooleanField(source='is_activated', required=False)
    isBackground = serializers.BooleanField(source='is_background', required=False)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Election
        fields = [
            "id",
            "title",
            "startDate",
            "endDate",
            "createdBy",
            "createdAt",
            "isActivated",
            "isBackground",
            "status",
        ]

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return Election.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


class ElectionPositionSerializer(serializers.ModelSerializer):
    position_name = serializers.CharField(source='position.name', read_only=True)
    position_scope = serializers.CharField(source='position.scope', read_only=True)
    position_program = serializers.IntegerField(
        source='position.program_id', read_only=True, allow_null=True
    )
    position_college = serializers.IntegerField(
        source='position.college_id', read_only=True, allow_null=True
    )

    class Meta:
        model = ElectionPosition
        fields = [
            'id',
            'election',
            'position',
            'position_name',
            'position_scope',
            'position_program',
            'position_college',
            'max_votes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['election']

    def create(self, validated_data):
        return ElectionPosition.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class PartySerializer(serializers.ModelSerializer):
    class Meta:
        model = Party
        fields = "__all__"
        read_only_fields = ["election"]

    def validate(self, data):
        request = self.context.get("request")

        election = Election.objects.filter(
            is_background=True,
            is_active=True
        ).first()

        if not election:
            raise serializers.ValidationError(
                "No active background election found."
            )

        if Party.objects.filter(
            name=data["name"],
            election=election,
            is_active=True
        ).exists():
            raise serializers.ValidationError(
                "Party already exists in this election."
            )

        return data

    def create(self, validated_data):
        election = Election.objects.filter(
            is_background=True,
            is_active=True
        ).first()

        if not election:
            raise serializers.ValidationError("No active background election.")

        validated_data["election"] = election
        return super().create(validated_data)


class CandidateSerializer(serializers.ModelSerializer):

    full_name = serializers.SerializerMethodField()
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    middle_name = serializers.CharField(source='user.middle_name', read_only=True)
    position_name = serializers.CharField(source='position.name', read_only=True)
    party_name = serializers.CharField(source='party.name', read_only=True)

    user_id = serializers.PrimaryKeyRelatedField(
        source='user',
        queryset=User.objects.all(),
        write_only=True
    )

    position_id = serializers.PrimaryKeyRelatedField(
        source='position',
        queryset=Position.objects.all(),
        write_only=True
    )

    party_id = serializers.PrimaryKeyRelatedField(
        source='party',
        queryset=Party.objects.all(),
        allow_null=True,
        required=False,
        write_only=True
    )

    class Meta:
        model = Candidate
        fields = [
            "id",
            "user_id",
            "position_id",
            "party_id",
            "full_name",
            "first_name",
            "last_name",
            "middle_name",
            "position_name",
            "party_name",
            "is_active",
            "created_at",
        ]

    def get_full_name(self, obj):
        """Last name, first name middle name — e.g. de la Cruz, John Mark"""
        user = obj.user
        last = (user.last_name or '').strip()
        first = (user.first_name or '').strip()
        middle = (user.middle_name or '').strip() if user.middle_name else ''
        given = ' '.join(part for part in (first, middle) if part)
        if last and given:
            return f'{last}, {given}'
        if last:
            return last
        return given or user.username

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['position_id'] = instance.position_id
        return data

    def validate(self, data):
        user = data.get('user')
        position = data.get('position')

        if self.instance is None:
            if Candidate.objects.filter(
                user=user,
                position=position,
                is_active=True
            ).exists():
                raise serializers.ValidationError(
                    "This user is already running for this position."
                )

        return data


class VoteChoiceSerializer(serializers.Serializer):
    candidate_id = serializers.IntegerField()


class VoteSubmitSerializer(serializers.Serializer):
    election_id = serializers.IntegerField()
    choices = VoteChoiceSerializer(many=True)

    def validate(self, attrs):
        request = self.context['request']
        if request.user.role != 'voter':
            raise serializers.ValidationError('Only voters can submit ballots.')

        from biometrics.services import assert_face_verified_for_vote

        assert_face_verified_for_vote(request.user)

        election = Election.objects.filter(
            pk=attrs['election_id'],
            is_active=True,
            is_activated=True,
        ).first()
        if not election:
            raise serializers.ValidationError(
                'Activated election not found. Voting is only open for the '
                'currently activated election.'
            )

        try:
            assert_election_open_for_voting(election)
        except Exception as exc:
            raise serializers.ValidationError(str(exc)) from exc

        attrs['election'] = election
        choice_rows = attrs.get('choices') or []
        if not choice_rows:
            raise serializers.ValidationError('At least one choice is required.')

        candidate_ids = [c['candidate_id'] for c in choice_rows]
        candidates = Candidate.objects.filter(
            pk__in=candidate_ids,
            election=election,
            is_active=True,
        ).select_related('position', 'position__program', 'position__college')
        by_id = {c.id: c for c in candidates}
        if len(by_id) != len(set(candidate_ids)):
            raise serializers.ValidationError('Invalid or duplicate candidate.')

        voter = User.objects.select_related('program__college').get(
            pk=request.user.pk
        )
        if voter.role == 'voter' and not voter.program_id:
            raise serializers.ValidationError(
                'Confirm your program before voting.'
            )

        for candidate in by_id.values():
            if not position_applies_to_voter(candidate.position, voter):
                raise serializers.ValidationError(
                    f'You cannot vote for {candidate.position.name} '
                    f'(not in your college/program scope).'
                )

        max_by_position = {
            ep.position_id: ep.max_votes
            for ep in ElectionPosition.objects.filter(election=election)
        }
        picks_by_position = defaultdict(list)
        for cid in candidate_ids:
            candidate = by_id[cid]
            picks_by_position[candidate.position_id].append(candidate)

        for position_id, picks in picks_by_position.items():
            max_votes = max_by_position.get(position_id, 1)
            if len(picks) > max_votes:
                raise serializers.ValidationError(
                    f'Too many selections for position id {position_id} '
                    f'(max {max_votes}).'
                )

        if BallotSubmission.objects.filter(
            voter=request.user,
            election=election,
        ).exists():
            raise serializers.ValidationError(
                'You have already submitted a ballot for this election.'
            )

        attrs['voter'] = voter
        attrs['resolved_candidates'] = [by_id[cid] for cid in candidate_ids]
        attrs['choices_metadata'] = [
            {
                'candidate_id': c.id,
                'position_id': c.position_id,
                'position_name': c.position.name,
                'candidate_name': (
                    f'{c.user.last_name}, {c.user.first_name}'.strip()
                ),
            }
            for c in attrs['resolved_candidates']
        ]
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        request = self.context['request']
        election = validated_data['election']
        voter = validated_data['voter']
        resolved = validated_data['resolved_candidates']
        ctx = self.context

        from biometrics.services import get_face_status

        face_status = get_face_status(request.user)
        face_verified = (
            face_status.get('verified', False)
            if face_status.get('enabled')
            else True
        )

        ballot = BallotSubmission.objects.create(
            voter=request.user,
            election=election,
            ip_address=ctx.get('ip_address'),
            user_agent=ctx.get('user_agent', ''),
            face_verified=face_verified,
            program_id=voter.program_id,
            college_id=voter.program.college_id if voter.program else None,
            choices_count=len(resolved),
        )

        results = []
        for candidate in resolved:
            vote_hash = make_vote_hash(
                request.user.id,
                election.id,
                candidate.position_id,
                candidate.id,
            )
            vote = Vote.objects.create(
                voter=request.user,
                candidate=candidate,
                election=election,
                position=candidate.position,
                ballot=ballot,
                vote_hash=vote_hash,
                blockchain_status='pending',
            )

            try:
                chain = record_vote_on_chain(vote_hash, election.id)
            except BlockchainServiceError as exc:
                raise serializers.ValidationError(
                    BLOCKCHAIN_ROLLBACK_MESSAGE
                ) from exc

            vote.blockchain_tx_hash = chain['tx_hash']
            vote.blockchain_block_number = chain['block_number']
            vote.blockchain_status = chain['status']
            vote.save(
                update_fields=[
                    'blockchain_tx_hash',
                    'blockchain_block_number',
                    'blockchain_status',
                ]
            )
            results.append(vote)

        ctx['ballot'] = ballot
        ctx['choices_metadata'] = validated_data['choices_metadata']
        return results


class VoteStatusSerializer(serializers.Serializer):
    has_voted = serializers.BooleanField()
    election_id = serializers.IntegerField(allow_null=True)
    submitted_at = serializers.DateTimeField(allow_null=True)
    choices_count = serializers.IntegerField(allow_null=True)
    election_title = serializers.CharField(allow_null=True)


class VotingAuditLogSerializer(serializers.ModelSerializer):
    voter_username = serializers.CharField(source='user.username', read_only=True)
    election_title = serializers.CharField(
        source='election.title',
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = VotingAuditLog
        fields = [
            'id',
            'voter_username',
            'election_title',
            'action',
            'success',
            'message',
            'ip_address',
            'metadata',
            'created_at',
        ]


class VoteLogSerializer(serializers.ModelSerializer):
    voter_username = serializers.CharField(source='voter.username', read_only=True)
    candidate_name = serializers.SerializerMethodField()
    position_name = serializers.CharField(source='position.name', read_only=True)
    election_title = serializers.CharField(source='election.title', read_only=True)

    class Meta:
        model = Vote
        fields = [
            'id',
            'voter_username',
            'candidate_name',
            'position_name',
            'election_title',
            'vote_hash',
            'blockchain_tx_hash',
            'blockchain_block_number',
            'blockchain_status',
            'created_at',
        ]

    def get_candidate_name(self, obj):
        return (
            f'{obj.candidate.user.first_name} {obj.candidate.user.last_name}'.strip()
        )


class PositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Position
        fields = "__all__"
    
    def create(self, validated_data):
        return Position.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

    def validate(self, data):
        if Position.objects.filter(
            name=data['name'],
            is_active=True
        ).exists():
            raise serializers.ValidationError(
                "Position already exists."
            )
        return data