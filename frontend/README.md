# Frontend — Vue 3 + Vite

Form → table UI for the app. Talks to the Django API.

## Prerequisites

- Node 18+
- The backend running (see `../backend/README.md`)

## Setup

```bash
cd frontend
npm install
cp .env.example .env.local     # sets VITE_API_URL=http://localhost:8000
npm run dev                    # http://localhost:5173
```

## Build (for AWS/S3)

```bash
npm run build      # outputs dist/ with hashed asset filenames
npm run preview    # serve the built dist/ locally to sanity-check
```

## How it works

- `App.vue` holds a single `view` state: `"form"` or `"table"`.
- `RecordForm.vue` submits to the API via the Pinia store, then emits `submitted` → view switches to the table.
- `RecordTable.vue` fetches all records on mount and renders them; "Add another" switches back to the form.
- `stores/records.js` (Pinia) holds state and the `fetchRecords` / `addRecord` actions.
- `api/client.js` is an Axios instance using `VITE_API_URL`.

## Notes

- Vite emits **hashed filenames** by default (`assets/index-XXXX.js`). This is what makes the "keep old builds on S3, don't break in-flight users" strategy work.
- The `VITE_API_URL` build-time env var points the bundle at your API (localhost in dev, the AWS backend URL in production).
