from datetime import timedelta

from django.db.models import Count
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from biometrics.models import FaceVerificationLog
from biometrics.serializers import FaceVerificationLogSerializer
from elections.models import (
    BallotSubmission,
    Candidate,
    Election,
    ElectionPosition,
    Vote,
    VotingAuditLog,
)
from elections.serializers import VoteLogSerializer, VotingAuditLogSerializer
from users.models import User


def _format_candidate_name(candidate):
    user = candidate.user
    last = (user.last_name or '').strip()
    first = (user.first_name or '').strip()
    middle = (user.middle_name or '').strip() if user.middle_name else ''
    given = ' '.join(part for part in (first, middle) if part)
    base = f'{last}, {given}' if last and given else (last or given or 'Unknown')
    party = candidate.party.name if candidate.party_id else 'Independent'
    return f'{base} ({party})'


def _election_summary(election):
    if not election:
        return None
    return {
        'id': election.id,
        'title': election.title,
        'is_activated': election.is_activated,
        'is_background': election.is_background,
        'status': election.status,
        'start_time': election.start_time,
        'end_time': election.end_time,
    }


def _build_results(election):
    if not election:
        return []

    positions = (
        ElectionPosition.objects.filter(election=election)
        .select_related('position')
        .order_by('position__name')
    )

    results = []
    for election_position in positions:
        position = election_position.position
        candidates = Candidate.objects.filter(
            election=election,
            position=position,
            is_active=True,
        ).select_related('user', 'party')

        tallies = (
            Vote.objects.filter(election=election, position=position)
            .values('candidate_id')
            .annotate(votes=Count('id'))
        )
        tally_map = {row['candidate_id']: row['votes'] for row in tallies}

        candidate_rows = [
            {
                'candidate_id': candidate.id,
                'name': _format_candidate_name(candidate),
                'votes': tally_map.get(candidate.id, 0),
            }
            for candidate in candidates
        ]
        candidate_rows.sort(key=lambda row: (-row['votes'], row['name']))

        results.append({
            'position_id': position.id,
            'position_name': position.name,
            'candidates': candidate_rows,
        })

    return results


class AdminDashboardView(APIView):
    """GET /api/admin/dashboard/ — aggregated admin overview."""

    def get(self, request):
        if request.user.role not in ('admin', 'superadmin'):
            return Response(
                {'detail': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        activated = Election.objects.filter(is_activated=True).first()
        background = Election.objects.filter(is_background=True).first()

        voters_qs = User.objects.filter(role='voter', is_active=True)
        total_voters = voters_qs.count()
        voters_ready = voters_qs.filter(program__isnull=False).count()

        candidate_election = background or activated
        total_candidates = 0
        if candidate_election:
            total_candidates = Candidate.objects.filter(
                election=candidate_election,
                is_active=True,
            ).count()

        ballots_submitted = 0
        votes_cast = 0
        remaining_voters = voters_ready
        turnout_percent = None
        blockchain_confirmed = 0
        blockchain_failed = 0

        if activated:
            ballots_submitted = BallotSubmission.objects.filter(
                election=activated,
            ).count()
            remaining_voters = max(0, voters_ready - ballots_submitted)

            vote_qs = Vote.objects.filter(election=activated)
            votes_cast = vote_qs.count()
            blockchain_confirmed = vote_qs.filter(
                blockchain_status='confirmed',
            ).count()
            blockchain_failed = vote_qs.filter(
                blockchain_status='failed',
            ).count()

            if voters_ready > 0:
                turnout_percent = round(
                    (ballots_submitted / voters_ready) * 100,
                    1,
                )

        since = timezone.now() - timedelta(hours=24)
        face_logs = FaceVerificationLog.objects.filter(created_at__gte=since)
        face_attempts_24h = face_logs.count()
        face_pass_24h = face_logs.filter(success=True).count()
        face_pass_rate_24h = (
            round((face_pass_24h / face_attempts_24h) * 100, 1)
            if face_attempts_24h
            else None
        )

        voter_timeline_qs = BallotSubmission.objects.select_related(
            'voter',
            'election',
        ).order_by('-submitted_at')
        if activated:
            voter_timeline_qs = voter_timeline_qs.filter(election=activated)
        voter_timeline_qs = voter_timeline_qs[:25]

        blockchain_logs_qs = Vote.objects.none()
        if activated:
            blockchain_logs_qs = (
                Vote.objects.filter(election=activated)
                .select_related(
                    'voter',
                    'candidate__user',
                    'position',
                    'election',
                )
                .order_by('-created_at')[:12]
            )

        system_logs_qs = VotingAuditLog.objects.select_related(
            'user',
            'election',
        ).order_by('-created_at')[:12]

        face_logs_qs = FaceVerificationLog.objects.select_related(
            'user',
        ).order_by('-created_at')[:8]

        return Response({
            'activated_election': _election_summary(activated),
            'background_election': _election_summary(background),
            'stats': {
                'total_voters': total_voters,
                'voters_ready': voters_ready,
                'total_candidates': total_candidates,
                'ballots_submitted': ballots_submitted,
                'votes_cast': votes_cast,
                'remaining_voters': remaining_voters,
                'turnout_percent': turnout_percent,
                'blockchain_confirmed': blockchain_confirmed,
                'blockchain_failed': blockchain_failed,
                'face_attempts_24h': face_attempts_24h,
                'face_pass_rate_24h': face_pass_rate_24h,
            },
            'results': _build_results(activated),
            'voter_timeline': [
                {
                    'id': ballot.id,
                    'voter_username': ballot.voter.username,
                    'election_title': ballot.election.title,
                    'choices_count': ballot.choices_count,
                    'submitted_at': ballot.submitted_at,
                }
                for ballot in voter_timeline_qs
            ],
            'blockchain_logs': VoteLogSerializer(
                blockchain_logs_qs,
                many=True,
            ).data,
            'system_logs': VotingAuditLogSerializer(
                system_logs_qs,
                many=True,
            ).data,
            'face_logs': FaceVerificationLogSerializer(
                face_logs_qs,
                many=True,
            ).data,
        })
