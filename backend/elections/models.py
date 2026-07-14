from django.db import models
from users.models import User, Program, College


# =========================
# ELECTION
# =========================
class Election(models.Model):
    STATUS = (
        ('NOT_STARTED', 'Not Started'),
        ('ACTIVE', 'Active'),
        ('PAUSED', 'Paused'),
        ('ENDED', 'Ended'),
        ('CANCELLED', 'Cancelled')
    )

    title = models.CharField(max_length=255)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()

    status = models.CharField(max_length=20, choices=STATUS, default='NOT_STARTED')

    is_activated = models.BooleanField(default=False)
    is_background = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_elections'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        # Only one active election at a time
        if self.is_activated:
            Election.objects.exclude(pk=self.pk).update(is_activated=False, is_background=False)

        if self.is_background:
            Election.objects.exclude(pk=self.pk).update(is_background=False)

        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


# =========================
# POSITION (REUSABLE ACROSS ELECTIONS)
# =========================
class Position(models.Model):
    POSITION_SCOPE = (
        ('program', 'Program Level'),
        ('college', 'College Level'),
        ('general', 'General'),
    )

    name = models.CharField(max_length=100, unique=True)
    scope = models.CharField(max_length=20, choices=POSITION_SCOPE, default='general')

    program = models.ForeignKey(
        Program,
        null=True,
        blank=True,
        on_delete=models.CASCADE
    )

    college = models.ForeignKey(
        College,
        null=True,
        blank=True,
        on_delete=models.CASCADE
    )

    is_active = models.BooleanField(default=True) #soft delete 
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def clean(self):
        # enforce correctness
        if self.scope == 'program' and not self.program:
            raise ValueError("Program-level position must have a program.")

        if self.scope == 'college' and not self.college:
            raise ValueError("College-level position must have a college.")

        if self.scope == 'general':
            self.program = None
            self.college = None

    def __str__(self):
        return self.name


# =========================
# ELECTION ↔ POSITION (CUSTOM RULES PER ELECTION)
# =========================
class ElectionPosition(models.Model):
    election = models.ForeignKey(
        Election,
        on_delete=models.CASCADE,
        related_name='election_positions'
    )

    position = models.ForeignKey(
        Position,
        on_delete=models.CASCADE,
        related_name='election_positions'
    )

    max_votes = models.IntegerField(default=1)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('election', 'position')

    def __str__(self):
        return f"{self.election.title} - {self.position.name}"


# =========================
# PARTY
# =========================
class Party(models.Model):
    name = models.CharField(max_length=255)
    election = models.ForeignKey(
        Election,
        on_delete=models.CASCADE,
        related_name='parties'
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


# =========================
# CANDIDATE
# =========================
class Candidate(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='candidates'
    )

    election = models.ForeignKey(
        Election,
        on_delete=models.CASCADE,
        related_name='candidates'
    )

    position = models.ForeignKey(
        Position,
        on_delete=models.CASCADE,
        related_name='candidates'
    )

    # ✅ FIX: allow independent candidates
    party = models.ForeignKey(
        Party,
        on_delete=models.CASCADE,
        related_name='candidates',
        null=True,
        blank=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'election', 'position'],
                name='unique_candidate_per_position_per_election'
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.position.name}"


# =========================
# VOTE
# =========================
class Vote(models.Model):
    BLOCKCHAIN_STATUS = (
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('failed', 'Failed'),
    )

    voter = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='votes'
    )

    candidate = models.ForeignKey(
        Candidate,
        on_delete=models.CASCADE,
        related_name='votes'
    )

    election = models.ForeignKey(
        Election,
        on_delete=models.CASCADE,
        related_name='votes'
    )

    position = models.ForeignKey(
        Position,
        on_delete=models.CASCADE,
        related_name='votes'
    )

    vote_hash = models.CharField(max_length=66, blank=True, db_index=True)
    blockchain_tx_hash = models.CharField(max_length=66, blank=True)
    blockchain_block_number = models.PositiveIntegerField(null=True, blank=True)
    blockchain_status = models.CharField(
        max_length=20,
        choices=BLOCKCHAIN_STATUS,
        default='pending',
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['voter', 'election', 'candidate'],
                name='unique_vote_per_voter_per_candidate_per_election'
            )
        ]

    ballot = models.ForeignKey(
        'BallotSubmission',
        on_delete=models.CASCADE,
        related_name='vote_lines',
        null=True,
        blank=True,
    )

    def __str__(self):
        return f"{self.voter.username} → {self.candidate.user.username}"


class BallotSubmission(models.Model):
    """One finalized ballot per voter per election."""

    STATUS = (
        ('success', 'Success'),
    )

    voter = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='ballot_submissions',
    )
    election = models.ForeignKey(
        Election,
        on_delete=models.CASCADE,
        related_name='ballot_submissions',
    )
    submitted_at = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=512, blank=True)
    face_verified = models.BooleanField(default=False)
    program_id = models.IntegerField(null=True, blank=True)
    college_id = models.IntegerField(null=True, blank=True)
    choices_count = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS, default='success')

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['voter', 'election'],
                name='unique_ballot_per_voter_per_election',
            )
        ]
        ordering = ['-submitted_at']

    def __str__(self):
        return f'Ballot {self.voter.username} @ {self.election.title}'


class VotingAuditLog(models.Model):
    ACTION_CHOICES = (
        ('ballot_submit_attempt', 'Ballot Submit Attempt'),
        ('ballot_submit_success', 'Ballot Submit Success'),
        ('ballot_submit_rejected', 'Ballot Submit Rejected'),
        ('blockchain_recorded', 'Blockchain Recorded'),
        ('blockchain_failed', 'Blockchain Failed'),
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='voting_audit_logs',
    )
    election = models.ForeignKey(
        Election,
        on_delete=models.CASCADE,
        related_name='voting_audit_logs',
        null=True,
        blank=True,
    )
    action = models.CharField(max_length=40, choices=ACTION_CHOICES)
    success = models.BooleanField(default=False)
    message = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username} {self.action} @ {self.created_at}'