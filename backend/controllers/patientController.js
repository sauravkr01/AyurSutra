const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Therapy = require('../models/Therapy');
const Notification = require('../models/Notification');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register new patient
const registerPatient = async (req, res) => {
    try {
        const { name, email, password, contact, blood_group, age, gender, location, medicalHistory } = req.body;

        // Check if patient already exists
        const existingPatient = await Patient.findOne({ email });
        if (existingPatient) {
            return res.status(400).json({ message: 'Patient already exists with this email' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create new patient
        const patient = new Patient({
            name,
            email,
            password: hashedPassword,
            contact,
            blood_group,
            age,
            gender,
            location,
            medicalHistory: medicalHistory || []
        });

        await patient.save();

        // Generate JWT token
        const token = jwt.sign(
            { patientId: patient._id, email: patient.email },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Patient registered successfully',
            token,
            patient: {
                id: patient._id,
                name: patient.name,
                email: patient.email,
                contact: patient.contact,
                blood_group: patient.blood_group,
                age: patient.age,
                gender: patient.gender,
                location: patient.location
            }
        });
    } catch (error) {
        console.error('Error registering patient:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Login patient
const loginPatient = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find patient
        const patient = await Patient.findOne({ email });
        if (!patient) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, patient.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { patientId: patient._id, email: patient.email },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            patient: {
                id: patient._id,
                name: patient.name,
                email: patient.email,
                contact: patient.contact,
                blood_group: patient.blood_group,
                age: patient.age,
                gender: patient.gender,
                location: patient.location,
                therapyProgress: patient.therapyProgress
            }
        });
    } catch (error) {
        console.error('Error logging in patient:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get patient profile
const getPatientProfile = async (req, res) => {
    try {
        const patientId = req.user.patientId;
        const patient = await Patient.findById(patientId)
            .populate('currentTherapy', 'name description level')
            .select('-password');

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        res.json(patient);
    } catch (error) {
        console.error('Error fetching patient profile:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Update patient profile
const updatePatientProfile = async (req, res) => {
    try {
        const patientId = req.user.patientId;
        const updates = req.body;

        // Remove password from updates if present
        delete updates.password;

        const patient = await Patient.findByIdAndUpdate(
            patientId,
            updates,
            { new: true, runValidators: true }
        ).select('-password');

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        res.json({ message: 'Profile updated successfully', patient });
    } catch (error) {
        console.error('Error updating patient profile:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get patient's therapy progress
const getTherapyProgress = async (req, res) => {
    try {
        const patientId = req.user.patientId;
        const patient = await Patient.findById(patientId)
            .populate('currentTherapy', 'name description level duration')
            .select('therapyProgress currentTherapy');

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        // Get upcoming appointments
        const upcomingAppointments = await Appointment.find({
            patientId,
            status: { $in: ['scheduled', 'confirmed'] },
            appointmentDate: { $gte: new Date() }
        })
        .populate('doctorId', 'name specialization')
        .populate('therapyId', 'name level')
        .sort({ appointmentDate: 1 });

        res.json({
            therapyProgress: patient.therapyProgress,
            currentTherapy: patient.currentTherapy,
            upcomingAppointments
        });
    } catch (error) {
        console.error('Error fetching therapy progress:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Submit therapy feedback
const submitTherapyFeedback = async (req, res) => {
    try {
        const patientId = req.user.patientId;
        const { appointmentId, effectiveness, sideEffects, improvements, feedback } = req.body;

        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        if (appointment.patientId.toString() !== patientId) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        // Update appointment with feedback
        appointment.therapyProgress = {
            effectiveness,
            sideEffects: sideEffects || [],
            improvements: improvements || [],
            patientFeedback: feedback
        };

        await appointment.save();

        // Update patient's therapy progress
        const patient = await Patient.findById(patientId);
        if (patient.therapyProgress.completedTherapies) {
            patient.therapyProgress.completedTherapies.push({
                therapyType: appointment.therapyId.name,
                completionDate: new Date(),
                effectiveness,
                sideEffects: sideEffects || [],
                improvements: improvements || []
            });
        }

        // Update health score based on effectiveness
        if (effectiveness >= 7) {
            patient.therapyProgress.healthScore = Math.min(100, patient.therapyProgress.healthScore + 10);
        } else if (effectiveness >= 5) {
            patient.therapyProgress.healthScore = Math.min(100, patient.therapyProgress.healthScore + 5);
        }

        await patient.save();

        res.json({ message: 'Feedback submitted successfully' });
    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get patient notifications
const getPatientNotifications = async (req, res) => {
    try {
        const patientId = req.user.patientId;
        const notifications = await Notification.find({
            recipientId: patientId,
            recipientType: 'Patient',
            isActive: true
        })
        .sort({ scheduledFor: -1 })
        .limit(50);

        res.json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Mark notification as read
const markNotificationAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;
        const patientId = req.user.patientId;

        const notification = await Notification.findOneAndUpdate(
            { _id: notificationId, recipientId: patientId },
            { read: true, readAt: new Date() },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    registerPatient,
    loginPatient,
    getPatientProfile,
    updatePatientProfile,
    getTherapyProgress,
    submitTherapyFeedback,
    getPatientNotifications,
    markNotificationAsRead
};
