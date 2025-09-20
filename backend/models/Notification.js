const mongoose = require("mongoose");
const schema = mongoose.Schema;

const NotificationSchema = new schema({
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'recipientType'
    },
    recipientType: {
        type: String,
        required: true,
        enum: ['Patient', 'Doctor']
    },
    type: {
        type: String,
        required: true,
        enum: ['appointment_reminder', 'pre_procedure', 'post_procedure', 'therapy_update', 'payment_reminder', 'emergency', 'system']
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    channel: {
        type: String,
        required: true,
        enum: ['email', 'sms', 'in-app', 'push']
    },
    scheduledFor: {
        type: Date,
        required: true
    },
    sent: {
        type: Boolean,
        default: false
    },
    sentAt: Date,
    read: {
        type: Boolean,
        default: false
    },
    readAt: Date,
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    metadata: {
        appointmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Appointment'
        },
        therapyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Therapy'
        },
        customData: mongoose.Schema.Types.Mixed
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Notification = mongoose.model("Notification", NotificationSchema);
module.exports = Notification;
