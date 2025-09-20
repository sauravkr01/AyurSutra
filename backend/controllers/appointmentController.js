const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Therapy = require('../models/Therapy');
const Notification = require('../models/Notification');

// Automated therapy scheduling system
const scheduleAutomatedTherapy = async (req, res) => {
    try {
        const { patientId, therapyId, doctorId, startDate, preferences } = req.body;

        const patient = await Patient.findById(patientId);
        const doctor = await Doctor.findById(doctorId);
        const therapy = await Therapy.findById(therapyId);

        if (!patient || !doctor || !therapy) {
            return res.status(404).json({ message: 'Patient, doctor, or therapy not found' });
        }

        // Check therapy prerequisites
        if (therapy.prerequisites && therapy.prerequisites.length > 0) {
            const completedTherapies = patient.therapyProgress.completedTherapies.map(t => t.therapyType);
            const missingPrerequisites = therapy.prerequisites.filter(prereq => 
                prereq.required && !completedTherapies.includes(prereq.therapyType)
            );

            if (missingPrerequisites.length > 0) {
                return res.status(400).json({
                    message: 'Therapy prerequisites not met',
                    missingPrerequisites: missingPrerequisites.map(p => p.therapyType)
                });
            }
        }

        // Generate appointment schedule based on therapy duration
        const appointments = [];
        const therapyDuration = therapy.duration; // in days
        const sessionsPerWeek = 3; // Default: 3 sessions per week
        const daysBetweenSessions = Math.ceil(7 / sessionsPerWeek);

        let currentDate = new Date(startDate);
        let sessionNumber = 1;

        while (sessionNumber <= therapyDuration) {
            // Find available slot for this date
            const availableSlot = await findAvailableSlot(doctorId, currentDate, preferences);
            
            if (availableSlot) {
                const appointment = new Appointment({
                    patientId,
                    doctorId,
                    therapyId,
                    appointmentDate: currentDate,
                    startTime: availableSlot.startTime,
                    endTime: availableSlot.endTime,
                    status: 'scheduled',
                    sessionType: sessionNumber === 1 ? 'initial' : 'follow-up'
                });

                await appointment.save();
                appointments.push(appointment);

                // Schedule notifications
                await scheduleAppointmentNotifications(appointment);

                sessionNumber++;
            }

            // Move to next session date
            currentDate.setDate(currentDate.getDate() + daysBetweenSessions);
        }

        // Update patient's current therapy
        patient.currentTherapy = therapyId;
        patient.therapyProgress.currentLevel = therapy.level;
        await patient.save();

        res.status(201).json({
            message: 'Therapy scheduled successfully',
            appointments: appointments.map(apt => ({
                id: apt._id,
                date: apt.appointmentDate,
                startTime: apt.startTime,
                endTime: apt.endTime,
                status: apt.status
            }))
        });

    } catch (error) {
        console.error('Error scheduling therapy:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Find available slot for a doctor on a specific date
const findAvailableSlot = async (doctorId, date, preferences) => {
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return null;

    // Get doctor's working hours for the day
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'lowercase' });
    const isWorkingDay = doctor.workingHours.days.includes(dayOfWeek);
    
    if (!isWorkingDay) return null;

    // Find available slots for the date
    const daySlots = doctor.availableSlots.find(slot => 
        slot.date.toDateString() === date.toDateString()
    );

    if (!daySlots) {
        // Create default slots for the day
        const startHour = parseInt(doctor.workingHours.start.split(':')[0]);
        const endHour = parseInt(doctor.workingHours.end.split(':')[0]);
        const slots = [];

        for (let hour = startHour; hour < endHour; hour++) {
            slots.push({
                startTime: `${hour.toString().padStart(2, '0')}:00`,
                endTime: `${(hour + 1).toString().padStart(2, '0')}:00`,
                isBooked: false,
                patientId: null
            });
        }

        doctor.availableSlots.push({
            date: new Date(date),
            timeSlots: slots
        });

        await doctor.save();
        return slots[0]; // Return first available slot
    }

    // Find first available slot
    const availableSlot = daySlots.timeSlots.find(slot => !slot.isBooked);
    return availableSlot;
};

// Schedule notifications for an appointment
const scheduleAppointmentNotifications = async (appointment) => {
    const patient = await Patient.findById(appointment.patientId);
    const therapy = await Therapy.findById(appointment.therapyId);

    // Pre-procedure notification (24 hours before)
    const preProcedureDate = new Date(appointment.appointmentDate);
    preProcedureDate.setHours(preProcedureDate.getHours() - 24);

    const preProcedureNotification = new Notification({
        recipientId: appointment.patientId,
        recipientType: 'Patient',
        type: 'pre_procedure',
        title: 'Pre-Procedure Instructions',
        message: `Your ${therapy.name} session is scheduled for tomorrow. Please follow the pre-procedure instructions.`,
        channel: patient.preferences.notificationChannels.includes('email') ? 'email' : 'in-app',
        scheduledFor: preProcedureDate,
        priority: 'high',
        metadata: {
            appointmentId: appointment._id,
            therapyId: therapy._id
        }
    });

    await preProcedureNotification.save();

    // Post-procedure notification (2 hours after)
    const postProcedureDate = new Date(appointment.appointmentDate);
    postProcedureDate.setHours(postProcedureDate.getHours() + 2);

    const postProcedureNotification = new Notification({
        recipientId: appointment.patientId,
        recipientType: 'Patient',
        type: 'post_procedure',
        title: 'Post-Procedure Care',
        message: `Your ${therapy.name} session is complete. Please follow the post-procedure care instructions.`,
        channel: patient.preferences.notificationChannels.includes('email') ? 'email' : 'in-app',
        scheduledFor: postProcedureDate,
        priority: 'medium',
        metadata: {
            appointmentId: appointment._id,
            therapyId: therapy._id
        }
    });

    await postProcedureNotification.save();

    // Reminder notification (2 hours before)
    const reminderDate = new Date(appointment.appointmentDate);
    reminderDate.setHours(reminderDate.getHours() - 2);

    const reminderNotification = new Notification({
        recipientId: appointment.patientId,
        recipientType: 'Patient',
        type: 'appointment_reminder',
        title: 'Appointment Reminder',
        message: `Your ${therapy.name} session is in 2 hours. Please arrive 15 minutes early.`,
        channel: patient.preferences.notificationChannels.includes('sms') ? 'sms' : 'in-app',
        scheduledFor: reminderDate,
        priority: 'high',
        metadata: {
            appointmentId: appointment._id,
            therapyId: therapy._id
        }
    });

    await reminderNotification.save();
};

// Get appointments for a patient
const getPatientAppointments = async (req, res) => {
    try {
        const patientId = req.user.patientId;
        const { status, limit = 10, page = 1 } = req.query;

        const query = { patientId };
        if (status) {
            query.status = status;
        }

        const appointments = await Appointment.find(query)
            .populate('doctorId', 'name specialization contact')
            .populate('therapyId', 'name level description')
            .sort({ appointmentDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Appointment.countDocuments(query);

        res.json({
            appointments,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get appointments for a doctor
const getDoctorAppointments = async (req, res) => {
    try {
        const doctorId = req.user.doctorId;
        const { date, status, limit = 10, page = 1 } = req.query;

        const query = { doctorId };
        if (status) {
            query.status = status;
        }
        if (date) {
            const startOfDay = new Date(date);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            query.appointmentDate = { $gte: startOfDay, $lte: endOfDay };
        }

        const appointments = await Appointment.find(query)
            .populate('patientId', 'name contact blood_group age')
            .populate('therapyId', 'name level description')
            .sort({ appointmentDate: 1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Appointment.countDocuments(query);

        res.json({
            appointments,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        console.error('Error fetching doctor appointments:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Update appointment status
const updateAppointmentStatus = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { status, notes, vitalSigns } = req.body;
        const doctorId = req.user.doctorId;

        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        if (appointment.doctorId.toString() !== doctorId) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        appointment.status = status;
        if (notes) {
            appointment.notes = { ...appointment.notes, ...notes };
        }
        if (vitalSigns) {
            appointment.vitalSigns = { ...appointment.vitalSigns, ...vitalSigns };
        }

        await appointment.save();

        res.json({ message: 'Appointment updated successfully', appointment });
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Cancel appointment
const cancelAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const patientId = req.user.patientId;

        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        if (appointment.patientId.toString() !== patientId) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        appointment.status = 'cancelled';
        await appointment.save();

        // Cancel related notifications
        await Notification.updateMany(
            { 
                'metadata.appointmentId': appointmentId,
                sent: false 
            },
            { 
                isActive: false 
            }
        );

        res.json({ message: 'Appointment cancelled successfully' });
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get therapy recommendations based on patient profile
const getTherapyRecommendations = async (req, res) => {
    try {
        const patientId = req.user.patientId;
        const patient = await Patient.findById(patientId);

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        // Get all therapies
        const allTherapies = await Therapy.find({ isActive: true }).sort({ level: 1 });

        // Filter therapies based on patient's current level and completed therapies
        const completedTherapies = patient.therapyProgress.completedTherapies.map(t => t.therapyType);
        const currentLevel = patient.therapyProgress.currentLevel;

        const recommendedTherapies = allTherapies.filter(therapy => {
            // Skip if already completed
            if (completedTherapies.includes(therapy.name)) {
                return false;
            }

            // Check prerequisites
            if (therapy.prerequisites && therapy.prerequisites.length > 0) {
                const missingPrerequisites = therapy.prerequisites.filter(prereq => 
                    prereq.required && !completedTherapies.includes(prereq.therapyType)
                );
                if (missingPrerequisites.length > 0) {
                    return false;
                }
            }

            // Check contraindications based on medical history
            if (therapy.contraindications && therapy.contraindications.length > 0) {
                const hasContraindication = patient.medicalHistory.some(condition => 
                    therapy.contraindications.some(contraindication => 
                        condition.condition.toLowerCase().includes(contraindication.toLowerCase())
                    )
                );
                if (hasContraindication) {
                    return false;
                }
            }

            return true;
        });

        res.json({
            recommendedTherapies: recommendedTherapies.map(therapy => ({
                id: therapy._id,
                name: therapy.name,
                description: therapy.description,
                level: therapy.level,
                duration: therapy.duration,
                cost: therapy.cost,
                expectedBenefits: therapy.expectedBenefits
            })),
            currentLevel,
            completedTherapies
        });
    } catch (error) {
        console.error('Error getting therapy recommendations:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    scheduleAutomatedTherapy,
    getPatientAppointments,
    getDoctorAppointments,
    updateAppointmentStatus,
    cancelAppointment,
    getTherapyRecommendations
};
