# Form → Table App — Architecture & Roadmap

A small full-stack project used as a testbed for **zero-downtime frontend updates** on AWS.
User fills a form → data saves to Postgres via Django → view switches to a table showing the records.

---

## 1. Goal

- **App:** A form and a table. Submitting the form persists a record and switches the view to a table listing all records.
- **Real purpose:** A minimal, deployable app where we can experiment with the "auto-load new UI without manual refresh" approaches (version polling, service worker, response-header piggyback).

---

## 2. Tech stack

| Layer     | Choice                        | Notes                                      |
|-----------|-------------------------------|--------------------------------------------|
| Frontend  | Vue 3 (Vite) + Pinia + Axios  | Hashed asset filenames out of the box      |
| Backend   | Django + Django REST Framework| JSON API                                   |
| Database  | PostgreSQL                    | Local via Docker; RDS in AWS               |
| Deploy    | AWS (S3 + CloudFront for FE, EC2/ECS for BE, RDS for DB) | Decided in Phase 4 |

---

## 3. Repo structure — two separate projects

```
AWS/
├── backend/          # Django project (its own venv, git, deploy)
│   ├── manage.py
│   ├── config/       # settings, urls, wsgi
│   ├── records/      # app: model, serializer, viewset
│   └── requirements.txt
└── frontend/         # Vue 3 project (its own package.json, deploy)
    ├── src/
    │   ├── components/  (RecordForm.vue, RecordTable.vue)
    │   ├── stores/      (records.js — Pinia)
    │   ├── api/         (client.js — Axios)
    │   └── App.vue
    ├── index.html
    └── vite.config.js
```

Kept independent so they deploy to different AWS services and mirror a real production split.

---

## 4. Backend design (Django + DRF)

**Model — `records/models.py`** (example fields; adjust to your form):

```
Record
  id           auto
  name         CharField
  email        EmailField
  phone        CharField (optional)
  created_at   DateTimeField(auto_now_add=True)
```

**API endpoints** (DRF `ModelViewSet` + router):

| Method | Path              | Purpose            |
|--------|-------------------|--------------------|
| GET    | /api/records/     | List all records   |
| POST   | /api/records/     | Create a record    |
| GET    | /api/records/{id} | Retrieve one       |
| DELETE | /api/records/{id} | (optional) delete  |

**Extras:**
- `django-cors-headers` so the Vue dev server (localhost:5173) can call the API.
- `.env` for DB creds and `SECRET_KEY` (via `django-environ`).
- A `/version` endpoint or a build-hash response header — this becomes relevant in Phase 5.

---

## 5. Frontend design (Vue 3)

**Flow / state:**
- `App.vue` holds a `view` state: `"form"` or `"table"`.
- `RecordForm.vue` — controlled inputs; on submit → POST via store → on success switch `view` to `"table"`.
- `RecordTable.vue` — on mount, GET all records from the store and render rows.
- `stores/records.js` (Pinia) — holds records array + `addRecord()` / `fetchRecords()` actions.
- `api/client.js` — Axios instance with `baseURL` from an env var (`VITE_API_URL`).

**Why this shape:** keeps API logic in one place and makes the later version-check experiment easy to bolt on without touching components.

---

## 6. Local development

1. **Postgres:** run via Docker (`docker run postgres` or a small `docker-compose.yml`).
2. **Backend:** venv → `pip install -r requirements.txt` → migrate → `runserver` on `:8000`.
3. **Frontend:** `npm install` → `npm run dev` on `:5173`, pointing `VITE_API_URL` at `localhost:8000`.
4. Verify the full loop works locally before touching AWS.

---

## 7. AWS hosting (Phase 4)

- **Frontend:** `npm run build` → upload `dist/` to an **S3 bucket** → serve via **CloudFront** (HTTPS, CDN).
  - `index.html` and `sw.js` → `no-cache`.
  - Hashed JS/CSS assets → long cache (`max-age=31536000, immutable`).
  - **Keep old builds** on S3 (don't wipe on deploy) so in-flight users don't hit missing chunks.
- **Backend:** Django on **EC2** (or ECS/Fargate) behind an ALB; Gunicorn + Nginx.
- **Database:** **RDS Postgres**.
- **Zero-downtime deploy:** new frontend build gets new hashed files added to S3; old ones remain until a cleanup job removes builds older than N days.

---

## 8. The live-update experiment (Phase 5 — the actual point)

Once deployed, test each approach for "user on old page gets the new UI automatically":

1. **`version.json` check** — write build hash to `version.json` on deploy; frontend checks it on tab focus + route change; on mismatch → toast or reload.
2. **Response-header piggyback** — backend returns current build version in a header; Axios interceptor compares on every normal API response (zero extra requests).
3. **Service worker (Workbox)** — detect `waiting` worker → `skipWaiting()` + reload. Also gives chunk-caching.

For each: measure request overhead, latency to detect, and UX (toast vs forced reload). Add a **chunk-load-error → reload** backstop regardless of choice.

---

## 9. Build order

1. Backend: model + DRF API + CORS, running locally against Postgres.
2. Frontend: form + table wired to the API, running locally.
3. Verify end-to-end locally.
4. Deploy to AWS (S3/CloudFront + EC2/RDS).
5. Implement and compare the three live-update approaches.
