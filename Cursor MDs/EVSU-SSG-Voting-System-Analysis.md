# EVSU SSG Voting System — Architecture & Engineering Analysis

**Scope:** Read-only study of the repository and project PDF (no modifications to application source).  
**Date:** May 20, 2026  
**Analyst lens:** Software architect / full-stack engineer

---

## 1. Executive Summary

This workspace implements **EVSU Main Campus SSG (student government) elections** as a **decoupled React SPA + Django REST API** stack backed by **PostgreSQL**. The accompanying PDF describes an ambitious target: **blockchain vote storage**, **retina-scan biometrics (MediaPipe/Dlib)**, and **optional RAG AI** for candidate summaries.

**What is built today** is a solid **election administration foundation** (users, elections, positions, parties, candidates) with **JWT auth** and role-based UI routing. **Core voting, blockchain, biometrics, and audit features exist mainly as data models, routes, or placeholders**—not as end-to-end implemented flows.

| Layer | PDF (planned) | Codebase (observed) |
|--------|----------------|---------------------|
| Frontend | React voting UI, results, AI summaries | React 19 + Vite + Mantine; admin CRUD mature; voter voting is stub UI |
| Backend | JWT, vote validation, middleware to chain | Django 6 + DRF + SimpleJWT; elections/candidates API; **no Vote API** |
| Database | Users, candidates, votes, audit | PostgreSQL schema largely present; `Vote` model unused in views |
| Biometrics | MediaPipe/Dlib retina at vote time | **Not present** in repo |
| Blockchain | Ganache + Web3.py smart contract | **Not present**; admin route placeholder only |
| AI / RAG | Candidate platform summarization | **Not present** |

---

## 2. Project Context (from PDF)

**Title:** *Design and Development of a Blockchain-Enabled Voting System Integrating Artificial Intelligence and Retina Scan Authentication for EVSU Main Campus SSG Elections*

**Team roles (PDF):** Systems Analyst, Documentation Lead, Systems Architect/Lead Developer, PM/QA.

**Problem statement (condensed):** Manual, siloed processes; long queues; impersonation/tampering risk; low transparency; no automated fraud detection or secure vote tracking.

**Declared tech stack:**

- React.js, Django, PostgreSQL  
- Dlib & MediaPipe (retina)  
- Web3.py & Ganache (blockchain)  
- REST + JWT between all components  

**Intended data flow (PDF):**

```
React (Voting UI)
  → Django middleware (JWT + vote validation)
  → MediaPipe/Dlib (retina verification)
  → Private blockchain smart contract (vote storage)
  → Django / PostgreSQL (audit logs + candidate data)
  → Frontend (confirmation / results + AI candidate summary)
```

**SDG alignment:** 16 (institutions), 9 (innovation), 4 (education engagement), 10 (equal participation).

**Execution milestones (PDF):** Requirements → architecture/schema → env + Ganache → frontend/backend → retina + chain → testing full path `login → candidates → retina → vote → chain`.

---

## 3. Repository Layout

```
Integrative_Programming_2/
├── Design and Development of a Blockchain-Enabled Voting System ... .pdf
├── backend/                          # Django project
│   ├── evsu_ssg_voting_system/       # settings, root urls, wsgi
│   ├── users/                        # auth, colleges, programs
│   ├── elections/                    # elections, positions, parties, candidates, votes
│   └── manage.py
└── frontend/evsu-ssg-voting-system/  # React + TypeScript + Vite
    └── src/
        ├── api/client.ts             # Axios → http://127.0.0.1:8000/api
        ├── router/                   # role-protected routes
        ├── features/
        │   ├── auth/
        │   ├── admin/                # elections, candidates, voters_mgmt
        │   └── voter/
        └── shared/                   # UI primitives, contexts, hooks
```

No monorepo tooling; frontend and backend run as separate processes.

---

## 4. High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["Browser — React SPA (port Vite default)"]
        Login[Auth pages]
        AdminUI[Admin: Elections / Candidates / Voters]
        VoterUI[Voter: Dashboard / Voting stub]
    end

    subgraph API["Django REST API :8000"]
        JWT[JWT: /api/token/, /api/auth/login/]
        UsersAPI[/api/auth/*]
        ElectionsAPI[/api/elections/, position, party, candidates]
    end

    subgraph DB["PostgreSQL"]
        PG[(evsu_ssg_voting_system)]
    end

    subgraph Planned["Planned — not in repo"]
        Retina[MediaPipe / Dlib]
        Chain[Ganache + Web3.py]
        RAG[Optional RAG AI]
    end

    Client -->|HTTPS intended; HTTP dev| API
    API --> DB
    API -.->|future| Retina
    API -.->|future| Chain
    Client -.->|future| RAG
```

**Pattern:** Classic **three-tier SPA**: presentation (React), application (Django ViewSets/APIViews), persistence (PostgreSQL). Authentication is **stateless JWT** (access + refresh), with tokens stored in **browser `localStorage`** on the client.

---

## 5. Backend Deep Dive

### 5.1 Configuration (`evsu_ssg_voting_system/settings.py`)

| Setting | Value / behavior |
|---------|------------------|
| `AUTH_USER_MODEL` | `users.User` (custom) |
| Auth | `JWTAuthentication` default; `IsAuthenticated` default permission |
| CORS | `CORS_ALLOW_ALL_ORIGINS = True` (dev-friendly, not production-safe) |
| DB | PostgreSQL `evsu_ssg_voting_system` @ localhost |
| JWT lifetime | Access 2h, refresh 1 day |
| Pagination | Page size 10 (DRF); several list endpoints override shape manually |

**Security note:** `DEBUG = True`, insecure `SECRET_KEY` in repo, open CORS—acceptable for local dev only.

### 5.2 URL map

| Path | Handler |
|------|---------|
| `/admin/` | Django admin (models not registered in code reviewed) |
| `/api/auth/login/`, `register/`, `colleges/`, `programs/`, `users/` | `users` app |
| `/api/token/`, `/api/token/refresh/` | SimpleJWT |
| `/api/elections/` | `ElectionViewSet` |
| `/api/position/` | `PositionViewSet` |
| `/api/party/` | `PartyViewSet` (filter `?election_id=`) |
| `/api/candidates/` | `CandidateViewSet` |

**Missing relative to domain model:** No routes for `Vote`, results/tally, audit logs, blockchain callbacks, or biometric verification.

### 5.3 Domain model (conceptual ER)

```mermaid
erDiagram
    College ||--o{ Program : has
    Program ||--o{ User : enrolls
    User ||--o{ Election : creates
    Election ||--o{ ElectionPosition : configures
    Position ||--o{ ElectionPosition : reused
    Election ||--o{ Party : contains
    Election ||--o{ Candidate : has
    User ||--o{ Candidate : runs_as
    Position ||--o{ Candidate : for
    Party ||--o{ Candidate : optional
    User ||--o{ Vote : casts
    Candidate ||--o{ Vote : receives
    Election ||--o{ Vote : in
    Position ||--o{ Vote : for
```

**Key business rules encoded in models:**

1. **Single activated election:** `Election.save()` clears `is_activated` / `is_background` on other rows when one is set.
2. **Background election:** Used as the “staging” election for registering parties/candidates (`is_background=True`, `is_active=True`).
3. **Position scope:** `program`, `college`, or `general` with validation in `Position.clean()`.
4. **Vote integrity:** DB constraint `unique_vote_per_voter_per_position_per_election`.
5. **Candidate integrity:** One active candidacy per `(user, election, position)`; party optional (independent candidates).

**Election lifecycle fields:** `status` enum (`NOT_STARTED`, `ACTIVE`, `PAUSED`, `ENDED`, `CANCELLED`) exists but is not clearly driven by time or admin actions in views reviewed.

### 5.4 API behavior highlights

**Elections (`ElectionViewSet`):**

- CRUD + custom actions: `activate/`, `background/`, `current-background/`, `positions/`, `add_position/`, `delete-position/{id}/`
- List returns `{ results, total }` (custom, not pure DRF pagination envelope)

**Candidates (`CandidateViewSet`):**

- On create: auto-binds to current **background election**; auto-creates `ElectionPosition` if missing; duplicate checks
- Serializer exposes camelCase-friendly read fields (`full_name`, `position_name`, `party_name`) and `*_id` write fields

**Parties (`PartySerializer`):**

- Create only when a background election exists; duplicate name per election blocked

**Users:**

- `LoginView`: `AllowAny`, returns access/refresh + `UserSerializer` (`id`, `username`, `email`, `role`)
- `RegisterView`: creates voter-shaped user (no program assignment in serializer)
- `UserListView`: search across username, names, email — powers admin voter lookup

**Votes:** Model + migrations exist; **no ViewSet, serializer, or URL** → voting cannot persist through API yet.

---

## 6. Frontend Deep Dive

### 6.1 Stack

- **React 19**, **TypeScript**, **Vite 8**, **Mantine 8**, **React Router 7**, **Axios**, **react-hook-form** + **Yup**
- Feature-based folders: `auth`, `admin/*`, `voter/*`, `shared/*`

### 6.2 API client (`src/api/client.ts`)

- Base URL: `http://127.0.0.1:8000/api`
- Attaches `Authorization: Bearer <access_token>` from `localStorage`
- `withCredentials: true` (CORS credentials enabled on server)

### 6.3 Routing & authorization (`router.tsx`, `ProtectedRoute.tsx`)

| Route | Role | Status |
|-------|------|--------|
| `/`, `/register` | Public | Login/register wired to API |
| `/admin/*` | `admin` | Elections, voters search, candidates |
| `/admin/blockchain-logs`, `audit-logs`, `other-settings` | admin | **Placeholder text only** |
| `/voter/dashboard`, `/voter/voting` | `voter` | Dashboard mostly static; voting stub |

**Auth storage:** `access_token`, `refresh_token`, `role` in `localStorage`. No refresh interceptor observed—token expiry will hard-fail requests after 2 hours unless user re-logins.

**Role gap:** Backend supports `superadmin`; frontend `ProtectedRoute` only checks `admin` | `voter`.

### 6.4 Admin feature maturity

| Module | API integration | Notes |
|--------|-----------------|-------|
| Elections | Full | Create/edit/activate/background/delete; `BackgroundElectionContext` |
| Candidates | Full | CRUD, parties, positions, filters; tied to background election |
| Voters mgmt | Read/search | Uses `/api/auth/users/?search=`; display cards, no admin mutate |
| Dashboard | Stub | Placeholder component |

**Background election pattern:** Admin configures candidates/parties against the election marked `is_background`. Separately, `is_activated` marks the “live” election (intended for voters)—frontend voter flows do not yet consume this distinction from API.

### 6.5 Voter feature maturity

- **Dashboard:** `ElectionCard` uses **hardcoded** title/dates (“Mama Mo Elections”); Participate → `alert()` only.
- **Voting page:** `PositionsWithCandidates` lists **hardcoded** names (Phil, Zhen, leonice)—matches PDF team names, not API data.
- **No vote submission**, no retina capture, no confirmation screen.

### 6.6 Cross-cutting frontend patterns

- **Hooks per domain:** `useElections`, `useCandidates`, `useVoterSearch`, etc.
- **Shared UI:** Custom inputs, modal, pagination, autocomplete
- **Duplicate `OnBackgroundElectionBox`** under elections and candidates features
- **Auth hook mismatch:** `useAuth` expects `user.name`; API returns `username` (no `name` field)—minor integration inconsistency

---

## 7. End-to-End Data Flows

### 7.1 Implemented: Admin login → manage election

```mermaid
sequenceDiagram
    participant U as Admin browser
    participant R as React
    participant D as Django API
    participant DB as PostgreSQL

    U->>R: POST / (login form)
    R->>D: POST /api/auth/login/
    D->>DB: authenticate User
    D-->>R: access, refresh, user{role}
    R->>R: localStorage tokens + role
    R->>D: GET /api/elections/ (Bearer)
    D->>DB: query Election
    D-->>R: {results, total}
    R->>D: POST /api/elections/{id}/background/
    D->>DB: set is_background, clear others
```

### 7.2 Implemented: Register candidate (admin)

```mermaid
sequenceDiagram
    participant R as React Admin
    participant D as Django
    participant DB as PostgreSQL

    R->>D: GET current-background election
    D-->>R: election id
    R->>D: POST /api/candidates/ {user_id, position_id, party_id?}
    D->>DB: resolve background election
    D->>DB: get_or_create ElectionPosition
    D->>DB: insert Candidate
    D-->>R: candidate DTO
```

### 7.3 Planned but not implemented: Cast vote (PDF)

```mermaid
sequenceDiagram
    participant V as Voter
    participant R as React
    participant D as Django
    participant Bio as Retina module
    participant C as Blockchain
    participant DB as PostgreSQL

    Note over V,DB: NOT BUILT — target from PDF

    V->>R: Open voting UI
    R->>D: GET positions/candidates (partially missing for voter)
    V->>Bio: Retina scan
    Bio-->>D: verification OK
    R->>D: POST vote (endpoint missing)
    D->>C: Web3.py write encrypted vote
    C-->>D: tx hash
    D->>DB: Vote + audit log
    D-->>R: confirmation
```

---

## 8. Gap Analysis: PDF vs Implementation

| PDF requirement | Implementation status |
|-----------------|-------------------------|
| React voting UI | Shell only (static/mock data) |
| JWT between components | Done (login + Bearer on API) |
| Vote validation middleware | No vote endpoints |
| Retina verification | Absent |
| Blockchain vote storage | Absent |
| Audit logs UI/API | Route placeholder |
| AI candidate summary | Absent |
| HTTPS/TLS | Dev HTTP assumed |
| Swagger/OpenAPI | Not observed |
| Ganache local chain | Not in repo |
| Encrypt votes before chain | N/A |
| Throttling (commented in settings) | Disabled in code |

**Interpretation:** The project is appropriately phased: **Milestone 1–2 partial** (schema + admin APIs + auth). **Milestone 2 tail and Milestone 3** (vote path, biometrics, chain, tests) remain ahead.

---

## 9. Security & Integrity (Architect Review)

**Strengths**

- JWT-based API auth with default `IsAuthenticated`
- DB uniqueness on votes and candidacy
- Separation of admin vs voter routes on frontend
- Password hashing via Django `create_user` / `set_password`

**Risks / gaps**

| Area | Concern |
|------|---------|
| CORS | `ALLOW_ALL_ORIGINS` + credentials |
| Secrets | Hardcoded `SECRET_KEY`, DB password in settings |
| Token storage | `localStorage` vulnerable to XSS |
| Authorization | No per-view role checks on backend (any authenticated user may hit admin APIs) |
| Vote secrecy | Not implemented; no ballot encryption |
| Biometric bypass | N/A until module exists |
| Chain immutability | N/A |
| Debug logging | `print` of credentials path in `LoginView` |
| CSRF | Less relevant for JWT API, but cookie/session not primary |

**Critical recommendation:** Add **DRF permission classes** by role (`IsAdmin`, `IsVoter`) on ViewSets before production; never rely on frontend `ProtectedRoute` alone.

---

## 10. Data Model ↔ API Serializer Conventions

Backend serializers often **map snake_case models to camelCase JSON** for the frontend (e.g. `startDate`, `isActivated`). Frontend TypeScript interfaces mirror this. Some endpoints return **raw Django field names** (`ElectionPositionSerializer` uses `__all__`), which may cause occasional field-name friction.

**Pagination inconsistency:** DRF `PAGE_SIZE=10` is configured, but list endpoints manually return `{ results, total }` without standard `next/previous` links—frontend passes `page` query params that may not be honored server-side on all endpoints.

---

## 11. Operational View

**Typical local run (inferred):**

1. PostgreSQL with database `evsu_ssg_voting_system`
2. `python manage.py migrate` in `backend/`
3. `python manage.py runserver` → `:8000`
4. `npm run dev` in `frontend/evsu-ssg-voting-system` → Vite dev server
5. Frontend calls `127.0.0.1:8000/api`

No Docker, CI, or `requirements.txt` committed in backend root (dependencies live in `venv` only)—reproducibility depends on documenting packages separately.

---

## 12. Engineering Observations & Recommendations

### What works well

- Clear **domain split** (`users` vs `elections`)
- **Reusable positions** across elections via `ElectionPosition` join
- **Background vs activated election** concept supports prep vs go-live workflow
- Frontend **feature-folder structure** scales for admin modules
- Thoughtful **duplicate prevention** on candidates/parties/positions

### Technical debt to address (when implementing next phases)

1. **Vote API:** `VoteViewSet` with voter-only create, idempotency, election window checks, and `max_votes` from `ElectionPosition`
2. **Role-based permissions** on all mutating endpoints
3. **Election status automation** from `start_time` / `end_time`
4. **Voter-facing API:** list active election, positions filtered by voter program/college scope
5. **Remove debug prints** and lock down CORS/hosts for deployment
6. **Token refresh** Axios interceptor
7. **Register `models` in Django admin** or drop unused admin URL
8. **Align PDF milestones** with repo modules (`blockchain/`, `biometrics/`, `audit/` packages)

### Suggested implementation order

1. Vote cast + tally read APIs (PostgreSQL only)  
2. Wire voter UI to real election/candidate endpoints  
3. Retina verification service (separate endpoint, called before vote POST)  
4. Blockchain adapter (write hash/encrypted payload; store tx id in `Vote` or `AuditLog`)  
5. Audit log + admin blockchain-logs page  
6. Optional RAG service for candidate text  

---

## 13. Conclusion

The **EVSU SSG Voting System** codebase is a **well-structured Django + React application** focused today on **identity, election configuration, and candidate management**. The **PDF describes the full vision**—blockchain immutability, biometric gate at vote time, and AI-assisted transparency—which is **architecturally sketched in routes and models but not yet wired**.

From an architect’s perspective, the **foundation is sound** for the next vertical slice: **authenticated vote casting with server-side validation**, then **attach trust layers** (biometrics and blockchain) at the middleware boundary exactly as the PDF’s data-flow diagram proposes.

---

## 14. Key File Reference (for navigation)

| Concern | Path |
|---------|------|
| Django settings | `backend/evsu_ssg_voting_system/settings.py` |
| Root URLs | `backend/evsu_ssg_voting_system/urls.py` |
| Domain models | `backend/elections/models.py`, `backend/users/models.py` |
| Election API | `backend/elections/views.py`, `urls.py` |
| Auth API | `backend/users/views.py`, `urls.py` |
| Axios client | `frontend/.../src/api/client.ts` |
| Routes | `frontend/.../src/router/router.tsx` |
| PDF (source doc) | `Design and Development of a Blockchain-Enabled Voting System ... Elections.docx.pdf` |

---

*This document was produced by read-only analysis. Application source files were not modified.*
