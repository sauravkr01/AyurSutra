const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register new doctor
const registerDoctor = async (req, res) => {
    try {
        const { name, email, password, contact, specialization, experience, licenseNumber, clinicAddress, workingHours, consultationFee } = req.body;

        // Check if doctor already exists
        const existingDoctor = await Doctor.findOne({ email });
        if (existingDoctor) {
            return res.status(400).json({ message: 'Doctor already exists with this email' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create new doctor
        const doctor = new Doctor({
            name,
            email,
            password: hashedPassword,
            contact,
            specialization,
            experience,
            licenseNumber,
            clinicAddress,
            workingHours,
            consultationFee
        });

        await doctor.save();

        // Generate JWT token
        const token = jwt.sign(
            { doctorId: doctor._id, email: doctor.email },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Doctor registered successfully',
            token,
            doctor: {
                id: doctor._id,
                name: doctor.name,
                email: doctor.email,
                contact: doctor.contact,
                specialization: doctor.specialization,
                experience: doctor.experience,
                licenseNumber: doctor.licenseNumber,
                clinicAddress: doctor.clinicAddress,
                consultationFee: doctor.consultationFee
            }
        });
    } catch (error) {
        console.error('Error registering doctor:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Login doctor
const loginDoctor = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find doctor
        const doctor = await Doctor.findOne({ email });
        if (!doctor) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, doctor.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { doctorId: doctor._id, email: doctor.email },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            doctor: {
                id: doctor._id,
                name: doctor.name,
                email: doctor.email,
                contact: doctor.contact,
                specialization: doctor.specialization,
                experience: doctor.experience,
                licenseNumber: doctor.licenseNumber,
                clinicAddress: doctor.clinicAddress,
                consultationFee: doctor.consultationFee,
                ratings: doctor.ratings
            }
        });
    } catch (error) {
        console.error('Error logging in doctor:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get doctor profile
const getDoctorProfile = async (req, res) => {
    try {
        const doctorId = req.user.doctorId;
        const doctor = await Doctor.findById(doctorId).select('-password');

        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        res.json(doctor);
    } catch (error) {
        console.error('Error fetching doctor profile:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Update doctor profile
const updateDoctorProfile = async (req, res) => {
    try {
        const doctorId = req.user.doctorId;
        const updates = req.body;

        // Remove password from updates if present
        delete updates.password;

        const doctor = await Doctor.findByIdAndUpdate(
            doctorId,
            updates,
            { new: true, runValidators: true }
        ).select('-password');

        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        res.json({ message: 'Profile updated successfully', doctor });
    } catch (error) {
        console.error('Error updating doctor profile:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get all doctors
const getAllDoctors = async (req, res) => {
    try {
        const { specialization, location } = req.query;
        
        let query = { isActive: true };
        
        if (specialization) {
            query.specialization = specialization;
        }
        
        if (location) {
            query['clinicAddress.city'] = new RegExp(location, 'i');
        }

        const doctors = await Doctor.find(query)
            .select('-password')
            .sort({ ratings: -1 });

        res.json(doctors);
    } catch (error) {
        console.error('Error fetching doctors:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get doctor's patients
const getDoctorPatients = async (req, res) => {
    try {
        const doctorId = req.user.doctorId;
        const { limit = 10, page = 1 } = req.query;

        // Get patients who have appointments with this doctor
        const appointments = await Appointment.find({ doctorId })
            .populate('patientId', 'name contact blood_group age gender location')
            .sort({ appointmentDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        // Extract unique patients
        const patients = appointments.map(apt => apt.patientId).filter((patient, index, self) => 
            index === self.findIndex(p => p._id.toString() === patient._id.toString())
        );

        res.json({
            patients,
            totalPages: Math.ceil(patients.length / limit),
            currentPage: page,
            total: patients.length
        });
    } catch (error) {
        console.error('Error fetching doctor patients:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Update doctor availability
const updateDoctorAvailability = async (req, res) => {
    try {
        const doctorId = req.user.doctorId;
        const { date, timeSlots } = req.body;

        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        // Find existing slot for the date or create new one
        const existingSlotIndex = doctor.availableSlots.findIndex(slot => 
            slot.date.toDateString() === new Date(date).toDateString()
        );

        if (existingSlotIndex !== -1) {
            doctor.availableSlots[existingSlotIndex].timeSlots = timeSlots;
        } else {
            doctor.availableSlots.push({
                date: new Date(date),
                timeSlots: timeSlots
            });
        }

        await doctor.save();

        res.json({ message: 'Availability updated successfully' });
    } catch (error) {
        console.error('Error updating availability:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get doctor dashboard data
const getDoctorDashboard = async (req, res) => {
    try {
        const doctorId = req.user.doctorId;
        
        // Get today's appointments
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayAppointments = await Appointment.find({
            doctorId,
            appointmentDate: { $gte: today, $lt: tomorrow }
        })
        .populate('patientId', 'name contact')
        .populate('therapyId', 'name level')
        .sort({ appointmentDate: 1 });

        // Get upcoming appointments (next 7 days)
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        const upcomingAppointments = await Appointment.find({
            doctorId,
            appointmentDate: { $gte: tomorrow, $lt: nextWeek },
            status: { $in: ['scheduled', 'confirmed'] }
        })
        .populate('patientId', 'name contact')
        .populate('therapyId', 'name level')
        .sort({ appointmentDate: 1 });

        // Get patient statistics
        const totalPatients = await Appointment.distinct('patientId', { doctorId });
        const completedAppointments = await Appointment.countDocuments({
            doctorId,
            status: 'completed'
        });

        // Get therapy distribution
        const therapyStats = await Appointment.aggregate([
            { $match: { doctorId: doctor._id } },
            { $group: { _id: '$therapyId', count: { $sum: 1 } } },
            { $lookup: { from: 'therapies', localField: '_id', foreignField: '_id', as: 'therapy' } },
            { $unwind: '$therapy' },
            { $project: { therapyName: '$therapy.name', count: 1 } }
        ]);

        const dashboardData = {
            todayAppointments,
            upcomingAppointments,
            statistics: {
                totalPatients: totalPatients.length,
                completedAppointments,
                todayAppointmentsCount: todayAppointments.length,
                upcomingAppointmentsCount: upcomingAppointments.length
            },
            therapyDistribution: therapyStats
        };

        res.json(dashboardData);
    } catch (error) {
        console.error('Error fetching doctor dashboard:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    registerDoctor,
    loginDoctor,
    getDoctorProfile,
    updateDoctorProfile,
    getAllDoctors,
    getDoctorPatients,
    updateDoctorAvailability,
    getDoctorDashboard
};