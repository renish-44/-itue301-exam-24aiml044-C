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

TBD

## Richardson Maturity Model

**Level 2 (HTTP Verbs & Status Codes over Resource URIs)**  
The API organizes endpoints around resource nouns (`/api/v1/doctors`, `/api/v1/appointments`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) paired with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include hypermedia/HATEOAS `_links` controls in responses, so it stops at Level 2 rather than Level 3.

## Bundle Size (Task 2)

TBD

## Cache Timing (Task 5)

TBD

## Scaling Analysis (Task 5)

TBD
