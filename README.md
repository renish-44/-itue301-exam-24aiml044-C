# MediSlot – Set B

Clinic appointment booking application (MERN exam project).

## Tech Stack

- **Backend:** Express, Mongoose, MongoDB
- **Frontend:** React, Vite

## Folder Structure

```text
.
├── backend/            # Express + Mongoose (to be filled in)
│   └── .env.example
├── frontend/           # React + Vite (to be filled in)
│   └── .env.example
├── .gitignore
└── README.md
```

## MongoDB Setup

1. Copy `backend/.env.example` to `backend/.env` (never commit `.env` to Git):
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Set `MONGO_URI` in `backend/.env` to either your local MongoDB instance or your MongoDB Atlas connection string (appending the database name `medislot`):
   ```env
   # Local MongoDB
   MONGO_URI=mongodb://127.0.0.1:27017/medislot

   # Or MongoDB Atlas
   # MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/medislot
   ```
3. Install backend dependencies and run the seed script from `backend/` to populate initial doctors and demo accounts (`doctor@medislot.com` and `patient@medislot.com`):
   ```bash
   cd backend
   npm install
   npm run seed
   ```

## Backend Run Steps

```bash
cd backend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm run seed
npm start
```

## Frontend Run Steps

```bash
cd frontend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm run dev
```

## Richardson Maturity Model

**Level 2 (HTTP Verbs & Status Codes over Resource URIs)**  
The API organizes endpoints around resource nouns (`/api/v1/doctors`, `/api/v1/appointments`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) paired with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include hypermedia/HATEOAS `_links` controls in responses, so it stops at Level 2 rather than Level 3.

## Bundle Size (Task 2)

| Build | Main bundle size |
| --- | --- |
| Before lazy loading (`index-BeoKY1Il.js`) | 327.74 kB (gzip: 106.20 kB) |
| After lazy loading (`index-DpsslLiM.js`) | 329.05 kB (gzip: 106.82 kB) |

*Note:* With `React.lazy` + `Suspense`, Vite emitted a separate code-split chunk `dist/assets/DoctorPanel-B5QC4H-A.js` (`0.66 kB`, gzip: `0.36 kB`) that is only downloaded when a doctor visits `/doctor`. (The main bundle includes Vite's ~1.3 kB dynamic-import preload helper once lazy splitting is introduced, while `DoctorPanel` itself is split out.)

## Cache Timing (Task 5)

| Request # | X-Cache | Response time (ms) |
| --- | --- | --- |
| 1 | MISS | ___ |
| 2 | MISS | ___ |
| 3 | MISS | ___ |
| **Average (MISS)** | — | **___** |
| 4 | HIT | ___ |
| 5 | HIT | ___ |
| 6 | HIT | ___ |
| **Average (HIT)** | — | **___** |

*Interpretation:* Cache HIT responses are served directly from in-memory `node-cache` (`___ ms` avg) compared to Cache MISS requests (`___ ms` avg) that must query MongoDB over the network, reducing latency by approximately ___%.

## Scaling Analysis (Task 5)

If MediSlot scales horizontally to 3 backend instances behind a load balancer:
1. **`node-cache` is per-process:** invalidating `doctors:all` on one instance leaves stale data on the other two instances → replace `node-cache` with a shared external **Redis** cache.
2. **In-process `EventEmitter` is ephemeral:** `'appointment-booked'` listeners run only in the originating instance and pending reminders are lost on crash → offload reminders to a durable **message queue** (e.g., BullMQ/Redis or RabbitMQ) consumed by worker processes.
3. **`findOne`-then-`create` has a cross-instance race condition:** concurrent requests to different instances can both pass `findOne` → enforce uniqueness atomically in MongoDB via a **unique partial index** on `{ doctorId, date, timeSlot }` (for active statuses where `status != 'cancelled'`) or a transaction.

Following **stateless service design**, application instances should hold no shared in-memory state; all shared cache, queue, and persistence state must live in external shared services so any instance can handle any request identically.
