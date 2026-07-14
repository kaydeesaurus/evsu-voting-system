"""Which positions/candidates a voter may see and vote for."""

from django.db.models import Q

from elections.models import Position


def position_applies_to_voter(position: Position, user) -> bool:
    """
    general  -> all voters
    college  -> voters whose program belongs to that college
    program  -> voters in that program only
    """
    if position.scope == 'general':
        return True

    program = getattr(user, 'program', None)
    if not program:
        return False

    if position.scope == 'program':
        return position.program_id == program.id

    if position.scope == 'college':
        return position.college_id == program.college_id

    return False


def voter_scope_q(user):
    """Django Q filter for Candidate/Position querysets."""
    if getattr(user, 'role', None) != 'voter':
        return Q()

    program_id = getattr(user, 'program_id', None)
    if not program_id:
        return Q(position__scope='general')

    college_id = user.program.college_id
    return (
        Q(position__scope='general')
        | Q(position__scope='program', position__program_id=program_id)
        | Q(position__scope='college', position__college_id=college_id)
    )


def filter_positions_for_voter(queryset, user):
    if getattr(user, 'role', None) != 'voter':
        return queryset
    return queryset.filter(voter_scope_q(user))


def filter_candidates_for_voter(queryset, user):
    if getattr(user, 'role', None) != 'voter':
        return queryset
    return queryset.filter(voter_scope_q(user))
