from django.core.management.base import BaseCommand

from elections.services.blockchain_service import (
    BlockchainServiceError,
    make_vote_hash,
    ping_blockchain,
    record_vote_on_chain,
)


class Command(BaseCommand):
    help = 'Test Ganache connection and record a sample vote on chain.'

    def handle(self, *args, **options):
        try:
            info = ping_blockchain()
            self.stdout.write(self.style.SUCCESS(f'Connected: {info}'))
        except BlockchainServiceError as exc:
            self.stderr.write(str(exc))
            return

        sample_hash = make_vote_hash(1, 1, 1, 1)
        self.stdout.write(f'Sample vote hash: {sample_hash}')

        try:
            result = record_vote_on_chain(sample_hash, election_id=1)
            self.stdout.write(self.style.SUCCESS(f'Recorded on chain: {result}'))
        except BlockchainServiceError as exc:
            if 'already recorded' in str(exc).lower():
                self.stdout.write('Sample vote already on chain (OK).')
            else:
                self.stderr.write(str(exc))
