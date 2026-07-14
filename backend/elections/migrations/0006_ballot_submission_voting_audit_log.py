import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('elections', '0005_vote_blockchain_fields_and_constraint'),
    ]

    operations = [
        migrations.CreateModel(
            name='BallotSubmission',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('submitted_at', models.DateTimeField(auto_now_add=True)),
                ('ip_address', models.GenericIPAddressField(blank=True, null=True)),
                ('user_agent', models.CharField(blank=True, max_length=512)),
                ('face_verified', models.BooleanField(default=False)),
                ('program_id', models.IntegerField(blank=True, null=True)),
                ('college_id', models.IntegerField(blank=True, null=True)),
                ('choices_count', models.PositiveIntegerField(default=0)),
                ('status', models.CharField(choices=[('success', 'Success')], default='success', max_length=20)),
                ('election', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='ballot_submissions', to='elections.election')),
                ('voter', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='ballot_submissions', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'ordering': ['-submitted_at'],
            },
        ),
        migrations.CreateModel(
            name='VotingAuditLog',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('action', models.CharField(choices=[('ballot_submit_attempt', 'Ballot Submit Attempt'), ('ballot_submit_success', 'Ballot Submit Success'), ('ballot_submit_rejected', 'Ballot Submit Rejected'), ('blockchain_recorded', 'Blockchain Recorded'), ('blockchain_failed', 'Blockchain Failed')], max_length=40)),
                ('success', models.BooleanField(default=False)),
                ('message', models.TextField(blank=True)),
                ('ip_address', models.GenericIPAddressField(blank=True, null=True)),
                ('metadata', models.JSONField(blank=True, default=dict)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('election', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='voting_audit_logs', to='elections.election')),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='voting_audit_logs', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'ordering': ['-created_at'],
            },
        ),
        migrations.AddField(
            model_name='vote',
            name='ballot',
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='vote_lines', to='elections.ballotsubmission'),
        ),
        migrations.AddConstraint(
            model_name='ballotsubmission',
            constraint=models.UniqueConstraint(fields=('voter', 'election'), name='unique_ballot_per_voter_per_election'),
        ),
    ]
