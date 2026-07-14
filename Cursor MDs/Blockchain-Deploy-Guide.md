# Blockchain setup (Ganache + Django + React)

## 1. Ganache (you)

- Workspace **RUNNING**
- RPC: `http://127.0.0.1:7545`
- Chain ID: `1337`
- Use the account whose private key is in `backend/.env` (deployer / contract owner)

## 2. Backend `.env`

Copy `backend/.env.example` → `backend/.env` and set:

- `BLOCKCHAIN_PRIVATE_KEY` — Ganache account key (never commit)
- `BLOCKCHAIN_ACCOUNT_ADDRESS` — matching address
- `WEB3_PROVIDER_URI` / `BLOCKCHAIN_CHAIN_ID`

`BLOCKCHAIN_CONTRACT_ADDRESS` is filled automatically by deploy (step 3).

## 3. Install + deploy + migrate

From `backend/` with venv active:

```bash
pip install -r requirements.txt
python manage.py migrate elections
python manage.py deploy_voting_contract
python manage.py blockchain_ping
```

`deploy_voting_contract` compiles `blockchain/contracts/VotingRegistry.sol`, deploys to Ganache, writes `blockchain/artifacts/VotingRegistry.json`, and updates `.env`.

**Restart Django** after deploy so `BLOCKCHAIN_ENABLED` picks up the new contract address.

## 4. Vote flow (implemented)

| Step | What happens |
|------|----------------|
| Voter → **Finalize Vote** | `POST /api/votes/submit/` with `{ election_id, choices: [{ candidate_id }] }` |
| Django | Saves `Vote` rows in PostgreSQL |
| Web3.py | Calls `recordVote(voteHash, electionId)` on Ganache |
| Admin → **Blockchain Logs** | `GET /api/votes/` — tx hash, vote hash, status |

Vote hash formula (audit): `keccak(voterId:electionId:positionId:candidateId)`.

## 5. If Ganache resets

Redeploy and restart Django:

```bash
python manage.py deploy_voting_contract
```

Old chain data is gone; PostgreSQL vote rows may still exist but tx hashes point at the old chain.
