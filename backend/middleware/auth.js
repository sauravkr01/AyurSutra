const jwt = require('jsonwebtoken');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// Verify JWT token
const verifyToken = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'Access denied. No token provided.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        
        // Check if user exists
        const patient = await Patient.findById(decoded.patientId);
        const doctor = await Doctor.findById(decoded.doctorId);
        
        if (!patient && !doctor) {
            return res.status(401).json({ message: 'Invalid token. User not found.' });
        }

        // Add user info to request
        if (patient) {
            req.user = { patientId: patient._id, userType: 'patient' };
        } else if (doctor) {
            req.user = { doctorId: doctor._id, userType: 'doctor' };
        }

        next();
    } catch (error) {
        console.error('Token verification error:', error);
        res.status(401).json({ message: 'Invalid token.' });
    }
};

// Verify patient token only
const verifyPatientToken = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'Access denied. No token provided.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        
        if (!decoded.patientId) {
            return res.status(401).json({ message: 'Invalid token. Patient access required.' });
        }

        const patient = await Patient.findById(decoded.patientId);
        if (!patient) {
            return res.status(401).json({ message: 'Invalid token. Patient not found.' });
        }

        req.user = { patientId: patient._id, userType: 'patient' };
        next();
    } catch (error) {
        console.error('Patient token verification error:', error);
        res.status(401).json({ message: 'Invalid token.' });
    }
};

// Verify doctor token only
const verifyDoctorToken = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'Access denied. No token provided.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        
        if (!decoded.doctorId) {
            return res.status(401).json({ message: 'Invalid token. Doctor access required.' });
        }

        const doctor = await Doctor.findById(decoded.doctorId);
        if (!doctor) {
            return res.status(401).json({ message: 'Invalid token. Doctor not found.' });
        }

        req.user = { doctorId: doctor._id, userType: 'doctor' };
        next();
    } catch (error) {
        console.error('Doctor token verification error:', error);
        res.status(401).json({ message: 'Invalid token.' });
    }
};

module.exports = {
    verifyToken,
    verifyPatientToken,
    verifyDoctorToken
};
