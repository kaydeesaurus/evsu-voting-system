# Face Scan — setup and dev toggle

## Disable entire feature (when things go wrong)

In `backend/.env`:

```env
FACE_SCAN_ENABLED=false
```

Restart Django. Effects:

- Enroll/verify APIs no-op success (no DeepFace needed)
- Vote submit does **not** require face verification
- Frontend `/api/face/status/` returns `enabled: false` and bypasses gates

Turn back on:

```env
FACE_SCAN_ENABLED=true
```

## Install (first time)

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate biometrics
```

First enroll/verify downloads DeepFace models (can take several minutes).

## Voter flow

1. Login → confirm program → **enroll face** (`/voter/enroll-face`)
2. Dashboard → voting → **face verify** gate → ballot → finalize (also checked on server)

## Admin

- **Face Scan Logs** — `/admin/face-scan-logs`
- Reset enrollment: `POST /api/face/admin/reset/` body `{ "user_id": 123 }`

## Tuning

| Variable | Default | Meaning |
|----------|---------|---------|
| `FACE_SCAN_THRESHOLD` | `0.40` | Lower = stricter match |
| `FACE_SCAN_VERIFY_MINUTES` | `15` | How long verify lasts |
| `FACE_SCAN_MODEL` | `Facenet512` | DeepFace model |
| `FACE_SCAN_DETECTOR` | `opencv` | Face detector backend |

## Privacy

Only **embedding vectors** are stored in PostgreSQL — not enrollment photos.
