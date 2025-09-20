const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const appointmentController = require('../controllers/appointmentController');
const therapyController = require('../controllers/therapyController');
const { verifyPatientToken } = require('../middleware/auth');

// Public routes (no authentication required)
router.post('/register', patientController.registerPatient);
router.post('/login', patientController.loginPatient);

// Protected routes (authentication required)
router.use(verifyPatientToken);

// Patient profile routes
router.get('/profile', patientController.getPatientProfile);
router.put('/profile', patientController.updatePatientProfile);

// Therapy progress routes
router.get('/therapy-progress', patientController.getTherapyProgress);
router.get('/therapy-recommendations', appointmentController.getTherapyRecommendations);
router.get('/therapy-progress-data', therapyController.getTherapyProgressData);

// Appointment routes
router.get('/appointments', appointmentController.getPatientAppointments);
router.post('/appointments/schedule', appointmentController.scheduleAutomatedTherapy);
router.put('/appointments/:appointmentId/cancel', appointmentController.cancelAppointment);

// Feedback routes
router.post('/feedback', patientController.submitTherapyFeedback);

// Notification routes
router.get('/notifications', patientController.getPatientNotifications);
router.put('/notifications/:notificationId/read', patientController.markNotificationAsRead);

module.exports = router;