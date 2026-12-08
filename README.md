# CarePoint - Hospital Management System

A MERN stack web app for running day to day hospital work: patients book appointments
online, doctors run their consultations and write prescriptions, and the admin manages
departments, doctors and user accounts.

**Stack:** MongoDB, Express.js, React (Vite), Node.js, JWT, Mongoose

## Features

**Patient**
- Self registration and login
- Browse doctors by department, see free slots for a date and book one
- Cancel upcoming appointments
- View medical history and prescriptions
- Edit profile (blood group, allergies, contact details)

**Doctor**
- Daily appointment list with date and status filters
- Consultation form: diagnosis, medicines (dosage / frequency / days), advice, follow-up
- History of their own patients
- Manage working days and time slots

**Admin**
- Dashboard with counts and appointments per department (MongoDB aggregation)
- Add doctors, CRUD for departments
- Search users, enable / disable accounts
- View and cancel any appointment

## Security and access control

- Passwords hashed with bcrypt, never returned by the API (`select: false`)
- JWT sent as `Authorization: Bearer <token>`; `protect` middleware verifies it and reloads
  the user so disabled accounts are blocked immediately
- `authorize(...roles)` middleware guards each route by role
- Ownership checks inside controllers (a patient can only cancel their own appointment,
  a doctor can only read records of patients who booked with them)
- Admins cannot read medical records
- Rate limiting on login, `helmet` headers, JSON body size limit, regex input escaped in search

## Data consistency and performance

- Partial unique index on `{ doctor, date, slot }` for booked appointments. Two patients
  booking the same slot at the same time cannot both succeed - MongoDB rejects the second insert
- Indexes on the fields used for filtering and sorting (`patient + date`, `doctor + date`, `role`)
- `.lean()` and field projection on read-only queries, `Promise.all` for list + count
- Server side pagination (max 50 per page)
- Dashboard numbers computed with aggregation pipelines instead of loading documents into Node
- Department can't be deleted while doctors still belong to it

## Project structure

```
server/
  src/
    config/db.js            MongoDB connection
    models/                 User, Patient, Doctor, Department, Appointment, MedicalRecord
    middleware/             auth (JWT + roles), error handler, rate limit
    controllers/            business logic per module
    routes/                 Express routers
    utils/                  helpers, ApiError, asyncHandler, token
    app.js                  express app
    index.js                entry point
    seed.js                 demo data
client/
  src/
    api/client.js           axios instance + token interceptor
    context/AuthContext.jsx login state
    components/             layout, protected route, tables
    pages/admin|doctor|patient
```

## Running locally

Requirements: Node 18+ and MongoDB (local install or a free MongoDB Atlas cluster).

```bash
# backend
cd server
cp .env.example .env      # then edit MONGO_URI and JWT_SECRET
npm install
npm run seed              # optional demo data
npm run dev               # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

Demo logins after seeding:

| Role    | Email          | Password   |
|---------|----------------|------------|
| Admin   | admin@hms.com  | admin123   |
| Doctor  | ananya@hms.com | doctor123  |
| Patient | rahul@hms.com  | patient123 |

## API

| Method | Endpoint                         | Access                 |
|--------|----------------------------------|------------------------|
| POST   | /api/auth/register               | public (patients)      |
| POST   | /api/auth/login                  | public                 |
| GET    | /api/auth/me                     | logged in              |
| GET    | /api/users                       | admin                  |
| PATCH  | /api/users/:id/status            | admin                  |
| GET    | /api/departments                 | logged in              |
| POST/PUT/DELETE | /api/departments(/:id)  | admin                  |
| GET    | /api/doctors                     | logged in              |
| POST   | /api/doctors                     | admin                  |
| GET    | /api/doctors/:id                 | logged in              |
| PUT    | /api/doctors/:id                 | admin                  |
| GET    | /api/doctors/:id/slots?date=     | logged in              |
| PATCH  | /api/doctors/me/availability     | doctor                 |
| GET/PUT| /api/patients/me                 | patient                |
| GET    | /api/patients                    | admin, doctor (own)    |
| GET    | /api/appointments                | all (scoped by role)   |
| POST   | /api/appointments                | patient                |
| PATCH  | /api/appointments/:id/status     | owner / admin          |
| GET    | /api/records                     | patient, doctor        |
| POST   | /api/records                     | doctor                 |
| GET    | /api/stats                       | admin                  |

## Possible improvements

- Use MongoDB transactions (needs a replica set) for user + profile creation
- Refresh tokens stored in httpOnly cookies instead of localStorage
- Billing / invoices module and email reminders for appointments
- Unit and integration tests with Jest and Supertest
