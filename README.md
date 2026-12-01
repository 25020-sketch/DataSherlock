# DataSherlock

Development foundation for a data investigation platform built with React, TypeScript, Django REST Framework, PostgreSQL, Pandas, NumPy, and Recharts.

## Architecture

- `frontend/` contains the Vite React client. It owns presentation and future interactive data visualizations.
- `backend/` contains the Django REST API. `config/` owns project settings and URL routing; `investigations/` is the initial domain app boundary for future APIs and analysis workflows.
- PostgreSQL is configured in Django through environment variables. Credentials belong in a local `.env` file and must never be committed.
- Data processing belongs on the backend, where Pandas and NumPy can operate close to data access. The frontend should consume versioned JSON API responses.

This scaffold intentionally contains no investigation or analysis features yet.

## Prerequisites

- Node.js 20.19+ or 22.12+
- Python 3.12+ (check dependency compatibility if using a newer Python release)
- PostgreSQL 15+ for a running database

## Frontend

```bash
cd frontend
npm install
npm run dev
```

## Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py check
python manage.py runserver
```

Set `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` in `backend/.env` for PostgreSQL. Django uses SQLite when `DB_NAME` is unset so the API can start before PostgreSQL is provisioned. No secrets are supplied in this repository.

## Initial checks

```bash
cd frontend && npm run build
cd ../backend && .venv/bin/python manage.py check
```
