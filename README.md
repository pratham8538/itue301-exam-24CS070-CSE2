# MediSlot — Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks (Set B)

## Tech Stack
- **Frontend:** React (Vite), React Router DOM
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `events`
- **Database:** MongoDB

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Start a local MongoDB instance on `mongodb://127.0.0.1:27017` (or create a MongoDB Atlas cluster).
2. In `/backend`, copy `.env.example` to `.env` and fill in your credentials:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_super_secret_jwt_key
   ```
3. Seed initial doctors (including one unavailable doctor) and sample test accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   **Seeded test accounts:**
   - **Patient:** `patient@medislot.com` / `Patient@123`
   - **Doctor:** `doctor@medislot.com` / `Doctor@123`

### 2. Backend Run Instructions
```bash
cd backend
npm install
npm start
# or: node server.js
```
The Express API runs at `http://localhost:5000/api/v1`.

### 3. Frontend Run Instructions
1. In `/frontend`, copy `.env.example` to `.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Task 2: Lazy Loading Bundle-Size Measurement

Measured using `npm run build` (`vite build`) before and after splitting `DoctorPanel` with `React.lazy` + `Suspense`:

| Build Configuration | Main JS Bundle File | Main Bundle Size | Gzip Size | Separate `DoctorPanel` Chunk |
| :--- | :--- | :--- | :--- | :--- |
| Before Lazy Loading (Initial UI) | `dist/assets/index-H9EooAm7.js` | 278.36 kB | 87.77 kB | None |
| After Lazy Loading (Current UI) | `dist/assets/index-DU3Zoplu.js` | 286.56 kB | 90.06 kB | `dist/assets/DoctorPanel-BlrlRBwh.js` (3.06 kB / gzip 1.29 kB) |

---

## Task 3: Richardson Maturity Model Analysis

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**  
The API uses distinct resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) paired with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and semantically accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return structured JSON data without embedded HATEOAS hypermedia links.

---

## Task 5(b): `GET /api/v1/doctors` Cache Response-Time Table

Record 3 `X-Cache: MISS` and 3 `X-Cache: HIT` response times in Postman (wait 60s or call `PATCH /api/v1/doctors/:id` between MISS runs):

| Run # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| 1 | 149.89 ms | 2.74 ms |
| 2 | 102.33 ms | 2.23 ms |
| 3 | 74.17 ms | 1.19 ms |
| **Average** | **108.80 ms** | **2.05 ms** |

**Interpretation:** Cache `HIT` responses averaged **2.05 ms** compared to **108.80 ms** for `MISS` (~53× faster) because `node-cache` serves the serialized doctor list directly from process memory without querying MongoDB Atlas over the network.

---

## Task 5(d): Horizontal Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks stateful in-process assumptions because `node-cache` becomes fragmented per instance (invalidating on Instance A leaves stale doctor availability on Instances B and C) and the in-process `EventEmitter` only triggers listeners inside the instance that handled the request (if that instance crashes, the reminder is lost). Furthermore, the application-level `findOne` slot-clash check suffers from a TOCTOU race condition when two concurrent requests hit different instances simultaneously, allowing double-bookings. To achieve **stateless service design**, replace `node-cache` with a shared distributed **Redis** cache, replace the local `EventEmitter` with a durable message broker (**RabbitMQ** or **Redis Streams/BullMQ**), and enforce a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != 'cancelled'` so the database guarantees atomicity across all instances.
