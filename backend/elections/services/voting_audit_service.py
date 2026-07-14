from typing import Any, Optional

from elections.models import Election, VotingAuditLog


def client_ip(request) -> Optional[str]:
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


def client_user_agent(request) -> str:
    return (request.META.get('HTTP_USER_AGENT') or '')[:512]


def log_voting_event(
    *,
    user,
    action: str,
    success: bool,
    message: str = '',
    election: Optional[Election] = None,
    ip_address: Optional[str] = None,
    metadata: Optional[dict[str, Any]] = None,
) -> VotingAuditLog:
    return VotingAuditLog.objects.create(
        user=user,
        election=election,
        action=action,
        success=success,
        message=message,
        ip_address=ip_address,
        metadata=metadata or {},
    )


def assert_election_open_for_voting(election: Election) -> None:
    from rest_framework.exceptions import ValidationError

    if not election.is_active:
        raise ValidationError('Election is not active.')

    if not election.is_activated:
        raise ValidationError(
            'Voting is not open. An admin must activate this election first.'
        )

    if election.status == 'ENDED':
        raise ValidationError(
            'This election has been closed by an administrator.'
        )
