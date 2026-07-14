import json
import os
import re
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from solcx import compile_files, install_solc
from web3 import Web3


class Command(BaseCommand):
    help = 'Compile VotingRegistry.sol and deploy to Ganache; updates .env contract address.'

    def handle(self, *args, **options):
        contract_file = (
            Path(settings.BASE_DIR) / 'blockchain' / 'contracts' / 'VotingRegistry.sol'
        )
        artifacts_dir = Path(settings.BASE_DIR) / 'blockchain' / 'artifacts'
        artifacts_dir.mkdir(parents=True, exist_ok=True)

        if not settings.BLOCKCHAIN_PRIVATE_KEY:
            self.stderr.write('BLOCKCHAIN_PRIVATE_KEY missing in .env')
            return

        self.stdout.write('Installing solc 0.8.19...')
        install_solc('0.8.19')

        self.stdout.write(f'Compiling {contract_file}...')
        compiled = compile_files([str(contract_file)], solc_version='0.8.19')
        contract_id = next(
            (k for k in compiled if k.endswith(':VotingRegistry')),
            None,
        )
        if not contract_id:
            self.stderr.write(f'VotingRegistry not in compile output: {list(compiled)}')
            return
        artifact = compiled[contract_id]

        artifact_path = artifacts_dir / 'VotingRegistry.json'
        artifact_path.write_text(
            json.dumps({
                'contractName': 'VotingRegistry',
                'abi': artifact['abi'],
                'bytecode': artifact['bin'],
            }, indent=2),
            encoding='utf-8',
        )
        self.stdout.write(self.style.SUCCESS(f'Artifact saved: {artifact_path}'))

        w3 = Web3(Web3.HTTPProvider(settings.WEB3_PROVIDER_URI))
        if not w3.is_connected():
            self.stderr.write(
                f'Cannot connect to {settings.WEB3_PROVIDER_URI}. Start Ganache first.'
            )
            return

        account = w3.eth.account.from_key(settings.BLOCKCHAIN_PRIVATE_KEY)
        VotingRegistry = w3.eth.contract(abi=artifact['abi'], bytecode=artifact['bin'])

        nonce = w3.eth.get_transaction_count(account.address)
        tx = VotingRegistry.constructor().build_transaction({
            'from': account.address,
            'nonce': nonce,
            'chainId': settings.BLOCKCHAIN_CHAIN_ID,
            'gas': 3_000_000,
            'gasPrice': w3.to_wei('2', 'gwei'),
        })
        signed = account.sign_transaction(tx)
        tx_hash = w3.eth.send_raw_transaction(signed.raw_transaction)
        receipt = w3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)
        address = receipt.contractAddress

        self.stdout.write(self.style.SUCCESS(f'Deployed at: {address}'))
        self.stdout.write(f'Tx hash: {tx_hash.hex()}')

        self._update_env_contract_address(address)

    def _update_env_contract_address(self, address: str):
        env_path = Path(settings.BASE_DIR) / '.env'
        if not env_path.exists():
            self.stderr.write('.env not found; add BLOCKCHAIN_CONTRACT_ADDRESS manually.')
            return
        text = env_path.read_text(encoding='utf-8')
        line = f'BLOCKCHAIN_CONTRACT_ADDRESS={address}'
        if re.search(r'^BLOCKCHAIN_CONTRACT_ADDRESS=.*$', text, re.MULTILINE):
            text = re.sub(
                r'^BLOCKCHAIN_CONTRACT_ADDRESS=.*$',
                line,
                text,
                flags=re.MULTILINE,
            )
        else:
            text = text.rstrip() + '\n' + line + '\n'
        env_path.write_text(text, encoding='utf-8')
        os.environ['BLOCKCHAIN_CONTRACT_ADDRESS'] = address
        self.stdout.write(self.style.SUCCESS(f'Updated {env_path}'))
