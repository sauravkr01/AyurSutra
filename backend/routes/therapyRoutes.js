const express = require('express');
const router = express.Router();
const therapyController = require('../controllers/therapyController');
const { verifyToken } = require('../middleware/auth');

// Public routes
router.get('/', therapyController.getAllTherapies);
router.get('/:therapyId', therapyController.getTherapyById);
router.post('/initialize', therapyController.initializeDefaultTherapies);

// Protected routes
router.use(verifyToken);

// Therapy progress routes (for patients)
router.get('/progress/data', therapyController.getTherapyProgressData);

module.exports = router;