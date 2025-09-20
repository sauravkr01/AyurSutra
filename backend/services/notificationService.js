const Notification = require('../models/Notification');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Therapy = require('../models/Therapy');

// Send scheduled notifications
const sendScheduledNotifications = async () => {
    try {
        const now = new Date();
        const notifications = await Notification.find({
            scheduledFor: { $lte: now },
            sent: false,
            isActive: true
        });

        for (const notification of notifications) {
            await sendNotification(notification);
        }

        console.log(`Processed ${notifications.length} notifications`);
    } catch (error) {
        console.error('Error sending scheduled notifications:', error);
    }
};

// Send individual notification
const sendNotification = async (notification) => {
    try {
        // Mark as sent
        notification.sent = true;
        notification.sentAt = new Date();
        await notification.save();

        // Send based on channel
        switch (notification.channel) {
            case 'email':
                await sendEmailNotification(notification);
                break;
            case 'sms':
                await sendSMSNotification(notification);
                break;
            case 'in-app':
                // In-app notifications are already stored in database
                break;
            case 'push':
                await sendPushNotification(notification);
                break;
        }

        console.log(`Notification sent: ${notification.title} to ${notification.recipientId}`);
    } catch (error) {
        console.error('Error sending notification:', error);
        // Mark as failed
        notification.sent = false;
        await notification.save();
    }
};

// Send email notification
const sendEmailNotification = async (notification) => {
    // In a real implementation, you would integrate with email service like SendGrid, AWS SES, etc.
    console.log(`Email notification sent: ${notification.title} - ${notification.message}`);
    
    // For now, we'll just log it
    // In production, implement actual email sending logic here
};

// Send SMS notification
const sendSMSNotification = async (notification) => {
    // In a real implementation, you would integrate with SMS service like Twilio, AWS SNS, etc.
    console.log(`SMS notification sent: ${notification.title} - ${notification.message}`);
    
    // For now, we'll just log it
    // In production, implement actual SMS sending logic here
};

// Send push notification
const sendPushNotification = async (notification) => {
    // In a real implementation, you would integrate with push notification service like Firebase, OneSignal, etc.
    console.log(`Push notification sent: ${notification.title} - ${notification.message}`);
    
    // For now, we'll just log it
    // In production, implement actual push notification logic here
};

// Create notification for appointment
const createAppointmentNotification = async (appointmentId, type, scheduledFor, priority = 'medium') => {
    try {
        const appointment = await Appointment.findById(appointmentId)
            .populate('patientId', 'preferences')
            .populate('therapyId', 'name');

        if (!appointment) {
            throw new Error('Appointment not found');
        }

        const patient = appointment.patientId;
        const therapy = appointment.therapyId;

        let title, message, channel;

        switch (type) {
            case 'pre_procedure':
                title = 'Pre-Procedure Instructions';
                message = `Your ${therapy.name} session is scheduled for tomorrow. Please follow the pre-procedure instructions.`;
                channel = patient.preferences.notificationChannels.includes('email') ? 'email' : 'in-app';
                break;
            case 'post_procedure':
                title = 'Post-Procedure Care';
                message = `Your ${therapy.name} session is complete. Please follow the post-procedure care instructions.`;
                channel = patient.preferences.notificationChannels.includes('email') ? 'email' : 'in-app';
                break;
            case 'appointment_reminder':
                title = 'Appointment Reminder';
                message = `Your ${therapy.name} session is in 2 hours. Please arrive 15 minutes early.`;
                channel = patient.preferences.notificationChannels.includes('sms') ? 'sms' : 'in-app';
                break;
            case 'follow_up':
                title = 'Follow-up Required';
                message = `Please provide feedback for your recent ${therapy.name} session.`;
                channel = 'in-app';
                break;
            default:
                throw new Error('Invalid notification type');
        }

        const notification = new Notification({
            recipientId: patient._id,
            recipientType: 'Patient',
            type,
            title,
            message,
            channel,
            scheduledFor,
            priority,
            metadata: {
                appointmentId: appointment._id,
                therapyId: therapy._id
            }
        });

        await notification.save();
        return notification;
    } catch (error) {
        console.error('Error creating appointment notification:', error);
        throw error;
    }
};

// Create therapy progress notification
const createTherapyProgressNotification = async (patientId, therapyName, progressType) => {
    try {
        const patient = await Patient.findById(patientId);
        if (!patient) {
            throw new Error('Patient not found');
        }

        let title, message;

        switch (progressType) {
            case 'milestone_reached':
                title = 'Therapy Milestone Reached';
                message = `Congratulations! You have successfully completed ${therapyName} therapy.`;
                break;
            case 'level_up':
                title = 'Therapy Level Up';
                message = `You have progressed to the next level. You can now start ${therapyName} therapy.`;
                break;
            case 'health_improvement':
                title = 'Health Improvement Detected';
                message = `Great news! Your health score has improved. Keep up the good work!`;
                break;
            default:
                throw new Error('Invalid progress type');
        }

        const notification = new Notification({
            recipientId: patientId,
            recipientType: 'Patient',
            type: 'therapy_update',
            title,
            message,
            channel: 'in-app',
            scheduledFor: new Date(),
            priority: 'medium'
        });

        await notification.save();
        return notification;
    } catch (error) {
        console.error('Error creating therapy progress notification:', error);
        throw error;
    }
};

// Create emergency notification
const createEmergencyNotification = async (patientId, message) => {
    try {
        const notification = new Notification({
            recipientId: patientId,
            recipientType: 'Patient',
            type: 'emergency',
            title: 'Emergency Alert',
            message,
            channel: 'sms', // Emergency notifications should be SMS
            scheduledFor: new Date(),
            priority: 'urgent'
        });

        await notification.save();
        return notification;
    } catch (error) {
        console.error('Error creating emergency notification:', error);
        throw error;
    }
};

// Get notifications for user
const getUserNotifications = async (userId, userType, limit = 50) => {
    try {
        const notifications = await Notification.find({
            recipientId: userId,
            recipientType: userType,
            isActive: true
        })
        .sort({ scheduledFor: -1 })
        .limit(limit);

        return notifications;
    } catch (error) {
        console.error('Error fetching user notifications:', error);
        throw error;
    }
};

// Mark notification as read
const markNotificationAsRead = async (notificationId, userId) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: notificationId, recipientId: userId },
            { read: true, readAt: new Date() },
            { new: true }
        );

        return notification;
    } catch (error) {
        console.error('Error marking notification as read:', error);
        throw error;
    }
};

// Schedule recurring notifications
const scheduleRecurringNotifications = async (appointmentId) => {
    try {
        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            throw new Error('Appointment not found');
        }

        const appointmentDate = new Date(appointment.appointmentDate);

        // Pre-procedure notification (24 hours before)
        const preProcedureDate = new Date(appointmentDate);
        preProcedureDate.setHours(preProcedureDate.getHours() - 24);
        await createAppointmentNotification(appointmentId, 'pre_procedure', preProcedureDate, 'high');

        // Reminder notification (2 hours before)
        const reminderDate = new Date(appointmentDate);
        reminderDate.setHours(reminderDate.getHours() - 2);
        await createAppointmentNotification(appointmentId, 'appointment_reminder', reminderDate, 'high');

        // Post-procedure notification (2 hours after)
        const postProcedureDate = new Date(appointmentDate);
        postProcedureDate.setHours(postProcedureDate.getHours() + 2);
        await createAppointmentNotification(appointmentId, 'post_procedure', postProcedureDate, 'medium');

        // Follow-up notification (24 hours after)
        const followUpDate = new Date(appointmentDate);
        followUpDate.setHours(followUpDate.getHours() + 24);
        await createAppointmentNotification(appointmentId, 'follow_up', followUpDate, 'low');

    } catch (error) {
        console.error('Error scheduling recurring notifications:', error);
        throw error;
    }
};

module.exports = {
    sendScheduledNotifications,
    sendNotification,
    createAppointmentNotification,
    createTherapyProgressNotification,
    createEmergencyNotification,
    getUserNotifications,
    markNotificationAsRead,
    scheduleRecurringNotifications
};
