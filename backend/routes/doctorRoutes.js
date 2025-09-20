const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const appointmentController = require('../controllers/appointmentController');
const therapyController = require('../controllers/therapyController');
const { verifyDoctorToken } = require('../middleware/auth');

// Public routes (no authentication required)
router.post('/register', doctorController.registerDoctor);
router.post('/login', doctorController.loginDoctor);
router.get('/', doctorController.getAllDoctors);

// Protected routes (authentication required)
router.use(verifyDoctorToken);

// Doctor profile routes
router.get('/profile', doctorController.getDoctorProfile);
router.put('/profile', doctorController.updateDoctorProfile);

// Dashboard routes
router.get('/dashboard', doctorController.getDoctorDashboard);

// Patient management routes
router.get('/patients', doctorController.getDoctorPatients);

// Appointment management routes
router.get('/appointments', appointmentController.getDoctorAppointments);
router.put('/appointments/:appointmentId/status', appointmentController.updateAppointmentStatus);

// Availability management routes
router.put('/availability', doctorController.updateDoctorAvailability);

// Therapy management routes
router.get('/therapies', therapyController.getAllTherapies);
router.get('/therapies/:therapyId', therapyController.getTherapyById);

module.exports = router;