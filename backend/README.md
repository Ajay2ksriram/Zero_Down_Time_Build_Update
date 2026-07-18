# Backend — Django + DRF + Postgres

REST API for the form → table app.

## Prerequisites

- Python 3.11+
- Docker (for local Postgres) — or a Postgres you point `DATABASE_URL` at

## Setup

```bash
cd backend

# 1. Start Postgres
docker compose up -d

# 2. Create a virtualenv and install deps
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 3. Environment
cp .env.example .env

# 4. Migrate and run
python manage.py migrate
python manage.py createsuperuser     # optional, for /admin
python manage.py runserver           # http://localhost:8000
```

## API

Base URL: `http://localhost:8000`

| Method | Path                | Purpose           |
|--------|---------------------|-------------------|
| GET    | `/api/records/`     | List records      |
| POST   | `/api/records/`     | Create a record   |
| GET    | `/api/records/{id}/`| Retrieve one      |
| DELETE | `/api/records/{id}/`| Delete one        |
| GET    | `/version/`         | Current build version (Phase 5) |

### Create example

```bash
curl -X POST http://localhost:8000/api/records/ \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","phone":"555-0100"}'
```

## Notes

- CORS is open to the Vue dev server (`localhost:5173`). Tighten `CORS_ALLOWED_ORIGINS` for production.
- Secrets and DB config come from environment variables (`.env` locally, real env vars in AWS).
- `/admin` is available after creating a superuser.
