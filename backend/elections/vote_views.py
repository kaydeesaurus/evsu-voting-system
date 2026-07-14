from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from elections.models import BallotSubmission, Election, Vote, VotingAuditLog
from elections.serializers import (
    BLOCKCHAIN_ROLLBACK_MESSAGE,
    VoteLogSerializer,
    VoteStatusSerializer,
    VoteSubmitSerializer,
    VotingAuditLogSerializer,
)
from elections.services.voting_audit_service import (
    client_ip,
    client_user_agent,
    log_voting_event,
)


def _validation_detail(exc: ValidationError):
    if hasattr(exc, 'detail'):
        detail = exc.detail
        if isinstance(detail, dict):
            for value in detail.values():
                if isinstance(value, list) and value:
                    return str(value[0])
                return str(value)
        if isinstance(detail, list) and detail:
            return str(detail[0])
        return str(detail)
    return str(exc)


def _choices_from_request(request):
    raw = request.data.get('choices') or []
    if not isinstance(raw, list):
        return []
    return [
        {'candidate_id': row.get('candidate_id')}
        for row in raw
        if isinstance(row, dict) and row.get('candidate_id') is not None
    ]


class VoteSubmitView(APIView):
    """POST /api/votes/submit/ — voter finalizes ballot (DB + Ganache, strict rollback)."""

    def post(self, request):
        ip = client_ip(request)
        ua = client_user_agent(request)
        election_id = request.data.get('election_id')
        choices_meta = _choices_from_request(request)

        election = None
        if election_id:
            election = Election.objects.filter(pk=election_id).first()

        log_voting_event(
            user=request.user,
            election=election,
            action='ballot_submit_attempt',
            success=True,
            message='Finalize vote request received.',
            ip_address=ip,
            metadata={
                'election_id': election_id,
                'choices': choices_meta,
            },
        )

        serializer = VoteSubmitSerializer(
            data=request.data,
            context={
                'request': request,
                'ip_address': ip,
                'user_agent': ua,
            },
        )

        try:
            serializer.is_valid(raise_exception=True)
            votes = serializer.save()
        except ValidationError as exc:
            message = _validation_detail(exc)
            is_chain = BLOCKCHAIN_ROLLBACK_MESSAGE in message

            log_voting_event(
                user=request.user,
                election=election,
                action='blockchain_failed' if is_chain else 'ballot_submit_rejected',
                success=False,
                message=message,
                ip_address=ip,
                metadata={
                    'election_id': election_id,
                    'choices': choices_meta,
                },
            )

            return Response({'detail': message}, status=status.HTTP_400_BAD_REQUEST)

        ballot = serializer.context.get('ballot')
        choices_metadata = serializer.context.get('choices_metadata', [])

        log_voting_event(
            user=request.user,
            election=election,
            action='ballot_submit_success',
            success=True,
            message=f'Ballot saved with {len(votes)} vote line(s).',
            ip_address=ip,
            metadata={
                'ballot_id': ballot.id if ballot else None,
                'choices': choices_metadata,
                'vote_ids': [v.id for v in votes],
            },
        )

        for vote in votes:
            log_voting_event(
                user=request.user,
                election=election,
                action='blockchain_recorded',
                success=True,
                message='Vote hash recorded on chain.',
                ip_address=ip,
                metadata={
                    'vote_id': vote.id,
                    'candidate_id': vote.candidate_id,
                    'position_id': vote.position_id,
                    'vote_hash': vote.vote_hash,
                    'blockchain_tx_hash': vote.blockchain_tx_hash,
                    'blockchain_status': vote.blockchain_status,
                },
            )

        return Response(
            {
                'message': 'Vote submitted successfully.',
                'votes_recorded': len(votes),
                'ballot_id': ballot.id if ballot else None,
                'submitted_at': ballot.submitted_at if ballot else None,
                'votes': VoteLogSerializer(votes, many=True).data,
            },
            status=status.HTTP_201_CREATED,
        )


class VoteStatusView(APIView):
    """GET /api/votes/status/?election_id= — whether voter already voted."""

    def get(self, request):
        if request.user.role != 'voter':
            return Response(
                {'detail': 'Only voters can check vote status.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        election_id = request.query_params.get('election_id')
        if not election_id:
            activated = Election.objects.filter(
                is_active=True,
                is_activated=True,
            ).first()
            election_id = activated.id if activated else None

        ballot = None
        if election_id:
            ballot = (
                BallotSubmission.objects.filter(
                    voter=request.user,
                    election_id=election_id,
                )
                .select_related('election')
                .first()
            )

        data = {
            'has_voted': ballot is not None,
            'election_id': int(election_id) if election_id else None,
            'submitted_at': ballot.submitted_at if ballot else None,
            'choices_count': ballot.choices_count if ballot else None,
            'election_title': ballot.election.title if ballot else None,
        }
        return Response(VoteStatusSerializer(data).data)


class VoteLogListView(generics.ListAPIView):
    """GET /api/votes/ — admin blockchain audit log."""

    serializer_class = VoteLogSerializer

    def get_queryset(self):
        if self.request.user.role not in ('admin', 'superadmin'):
            return Vote.objects.none()

        qs = Vote.objects.select_related(
            'voter',
            'candidate__user',
            'position',
            'election',
        ).order_by('-created_at')

        election_id = self.request.query_params.get('election_id')
        if election_id:
            qs = qs.filter(election_id=election_id)

        status_filter = self.request.query_params.get('blockchain_status')
        if status_filter:
            qs = qs.filter(blockchain_status=status_filter)

        return qs

    def list(self, request, *args, **kwargs):
        if request.user.role not in ('admin', 'superadmin'):
            return Response(
                {'detail': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'results': serializer.data,
            'total': queryset.count(),
        })


class VotingAuditLogListView(APIView):
    """GET /api/audit/voting/ — admin voting audit trail."""

    def get(self, request):
        if request.user.role not in ('admin', 'superadmin'):
            return Response(
                {'detail': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        qs = VotingAuditLog.objects.select_related(
            'user',
            'election',
        ).order_by('-created_at')

        election_id = request.query_params.get('election_id')
        if election_id:
            qs = qs.filter(election_id=election_id)

        action = request.query_params.get('action')
        if action:
            qs = qs.filter(action=action)

        success_filter = request.query_params.get('success')
        if success_filter in ('true', 'false'):
            qs = qs.filter(success=success_filter == 'true')

        qs = qs[:500]
        serializer = VotingAuditLogSerializer(qs, many=True)
        return Response({
            'results': serializer.data,
            'total': qs.count(),
        })
