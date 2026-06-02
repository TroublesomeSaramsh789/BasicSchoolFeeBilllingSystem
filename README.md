# Billing System

Full-stack TypeScript billing system with:

- `frontend`: Vite + React + Mantine + React Router + Axios
- `backend`: Node + Express + TypeORM + PostgreSQL
- `docker-compose.yml`: frontend, backend, and PostgreSQL services

## Features

- User create, update, and delete
- User-centered billing and transaction history
- Bill template create, update, and delete
- Bill create, update, and delete
- Transaction create, update, and delete
- Calculated bill totals with `add`, `subtract`, and percentage `discount` line items
- Dashboard summary for invoices, payments, and outstanding balance

## Local setup

### Backend

1. Copy [backend/.env.example](/home/troublesome/Desktop/personal/testing-worksheet/backend/.env.example) to `backend/.env`
2. Install dependencies:

```bash
cd backend
npm install
```

3. Start the API:

```bash
npm run dev
```

### Frontend

1. Copy [frontend/.env.example](/home/troublesome/Desktop/personal/testing-worksheet/frontend/.env.example) to `frontend/.env`
2. Install dependencies:

```bash
cd frontend
npm install
```

3. Start the app:

```bash
npm run dev
```

Frontend default URL: `http://localhost:5173`

Backend default URL: `http://localhost:4000/api`

## Docker

Run everything together:

```bash
docker compose up --build
```

This starts:

- PostgreSQL on `5432`
- Backend on `4000`
- Frontend on `5173`

## Notes

- TypeORM runs with `synchronize: true` for quick setup in development.
- PostgreSQL decimal columns are transformed to numbers before reaching the API response.
