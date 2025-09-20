const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { verifyToken } = require('../middleware/auth');

// Protected routes (authentication required)
router.use(verifyToken);

// Appointment management routes
router.post('/schedule', appointmentController.scheduleAutomatedTherapy);
router.get('/patient', appointmentController.getPatientAppointments);
router.get('/doctor', appointmentController.getDoctorAppointments);
router.put('/:appointmentId/status', appointmentController.updateAppointmentStatus);
router.put('/:appointmentId/cancel', appointmentController.cancelAppointment);

// Therapy recommendation routes
router.get('/recommendations', appointmentController.getTherapyRecommendations);

module.exports = router;