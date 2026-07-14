import json
import logging
from pathlib import Path

from django.conf import settings
from web3 import Web3

logger = logging.getLogger(__name__)

CONTRACT_PATH = (
    Path(__file__).resolve().parent.parent.parent
    / 'blockchain'
    / 'contracts'
    / 'VotingRegistry.sol'
)
ARTIFACT_PATH = (
    Path(__file__).resolve().parent.parent.parent
    / 'blockchain'
    / 'artifacts'
    / 'VotingRegistry.json'
)


class BlockchainServiceError(Exception):
    pass


def _w3():
    if not settings.BLOCKCHAIN_ENABLED:
        raise BlockchainServiceError(
            'Blockchain is not configured. Set BLOCKCHAIN_CONTRACT_ADDRESS in .env '
            'after running: python manage.py deploy_voting_contract'
        )
    w3 = Web3(Web3.HTTPProvider(settings.WEB3_PROVIDER_URI))
    if not w3.is_connected():
        raise BlockchainServiceError(
            f'Cannot connect to Ganache at {settings.WEB3_PROVIDER_URI}. Is it running?'
        )
    return w3


def _contract(w3):
    if not ARTIFACT_PATH.exists():
        raise BlockchainServiceError(
            f'Contract artifact missing at {ARTIFACT_PATH}. Run deploy_voting_contract.'
        )
    artifact = json.loads(ARTIFACT_PATH.read_text(encoding='utf-8'))
    return w3.eth.contract(
        address=Web3.to_checksum_address(settings.BLOCKCHAIN_CONTRACT_ADDRESS),
        abi=artifact['abi'],
    )


def make_vote_hash(voter_id: int, election_id: int, position_id: int, candidate_id: int) -> str:
    w3 = Web3()
    payload = f'{voter_id}:{election_id}:{position_id}:{candidate_id}'
    return w3.keccak(text=payload).hex()


def record_vote_on_chain(vote_hash_hex: str, election_id: int) -> dict:
    """
    Record a vote commitment on Ganache. vote_hash_hex must be 0x + 64 hex chars.
    Returns dict with tx_hash, block_number, status.
    """
    w3 = _w3()
    contract = _contract(w3)
    account = w3.eth.account.from_key(settings.BLOCKCHAIN_PRIVATE_KEY)
    vote_hash = Web3.to_bytes(hexstr=vote_hash_hex)

    nonce = w3.eth.get_transaction_count(account.address)
    chain_id = settings.BLOCKCHAIN_CHAIN_ID

    tx = contract.functions.recordVote(vote_hash, int(election_id)).build_transaction({
        'from': account.address,
        'nonce': nonce,
        'chainId': chain_id,
        'gas': 300000,
        'gasPrice': w3.to_wei('2', 'gwei'),
    })

    signed = account.sign_transaction(tx)
    tx_hash = w3.eth.send_raw_transaction(signed.raw_transaction)
    receipt = w3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)

    if receipt.status != 1:
        raise BlockchainServiceError('Blockchain transaction reverted.')

    return {
        'tx_hash': tx_hash.hex(),
        'block_number': receipt.blockNumber,
        'status': 'confirmed',
    }


def ping_blockchain() -> dict:
    """Health check: connection + optional test read."""
    w3 = _w3()
    contract = _contract(w3)
    block = w3.eth.block_number
    owner = contract.functions.owner().call()
    return {
        'connected': True,
        'block_number': block,
        'contract_address': settings.BLOCKCHAIN_CONTRACT_ADDRESS,
        'contract_owner': owner,
        'chain_id': settings.BLOCKCHAIN_CHAIN_ID,
    }
