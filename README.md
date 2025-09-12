# API Documentation
# AyurSutra — Full MERN Starter (Backend + Frontend)

This document contains a ready-to-use starter codebase for **AyurSutra** (Panchakarma Patient Management & Therapy Scheduling). It's an opinionated but practical MERN scaffold including models, controllers, routes, basic auth, and a minimal React frontend with pages for Patients, Doctors, Therapies and Appointments.

---

## Project structure

```
ayursutra/
├── backend/
│   ├── index.js
│   ├── app.js
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Patient.js
│   │   ├── Doctor.js
│   │   ├── Therapy.js
│   │   └── Appointment.js
│   ├── controllers/
│   │   ├── patientController.js
│   │   ├── doctorController.js
│   │   ├── therapyController.js
│   │   └── appointmentController.js
│   ├── routes/
│   │   ├── patientRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── therapyRoutes.js
│   │   └── appointmentRoutes.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── utils/
│   │   └── scheduleUtils.js
│   └── .env

├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Patients.jsx
│   │   │   ├── Doctors.jsx
│   │   │   ├── Therapies.jsx
│   │   │   └── Appointments.jsx
│   │   ├── services/
│   │   │   ├── patientService.js
│   │   │   ├── doctorService.js
│   │   │   ├── therapyService.js
│   │   │   └── appointmentService.js
│   │   ├── App.jsx
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js

└── README.md
```

---

# Backend — Files

All backend files below. Create a folder `backend` and add these files.

### frontend/src/index.js

```js
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(<App />);
```

---

<!-- ## .env (example)

```
MONGO_URI=mongodb://127.0.0.1:27017/ayursutra
PORT=5000
JWT_SECRET=your_jwt_secret_here -->
```

---

## How to run (local)

1. Backend

   * `cd backend`
   * `npm install`
   <!-- * Create `.env` with the variables above -->
   * `npm run dev` (requires nodemon) or `npm start`

2. Frontend

   * `cd frontend`
   * `npm install`
   * `npm run dev`

<!-- Frontend expects backend at `http://localhost:5000/api` by default. -->

---
