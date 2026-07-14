# Generated manually for blockchain vote fields

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('elections', '0004_alter_candidate_election_alter_candidate_party_and_more'),
    ]

    operations = [
        migrations.RemoveConstraint(
            model_name='vote',
            name='unique_vote_per_voter_per_position_per_election',
        ),
        migrations.AddField(
            model_name='vote',
            name='vote_hash',
            field=models.CharField(blank=True, db_index=True, max_length=66),
        ),
        migrations.AddField(
            model_name='vote',
            name='blockchain_tx_hash',
            field=models.CharField(blank=True, max_length=66),
        ),
        migrations.AddField(
            model_name='vote',
            name='blockchain_block_number',
            field=models.PositiveIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='vote',
            name='blockchain_status',
            field=models.CharField(
                choices=[
                    ('pending', 'Pending'),
                    ('confirmed', 'Confirmed'),
                    ('failed', 'Failed'),
                ],
                default='pending',
                max_length=20,
            ),
        ),
        migrations.AddConstraint(
            model_name='vote',
            constraint=models.UniqueConstraint(
                fields=('voter', 'election', 'candidate'),
                name='unique_vote_per_voter_per_candidate_per_election',
            ),
        ),
    ]
