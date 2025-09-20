const mongoose = require("mongoose");
const schema = mongoose.Schema;

const AppointmentSchema = new schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    therapyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Therapy',
        required: true
    },
    appointmentDate: {
        type: Date,
        required: true
    },
    startTime: {
        type: String,
        required: true
    },
    endTime: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'rescheduled'],
        default: 'scheduled'
    },
    sessionType: {
        type: String,
        enum: ['initial', 'follow-up', 'emergency'],
        default: 'initial'
    },
    notes: {
        preSession: String,
        duringSession: String,
        postSession: String
    },
    vitalSigns: {
        bloodPressure: String,
        heartRate: Number,
        temperature: Number,
        weight: Number,
        height: Number,
        recordedAt: Date
    },
    therapyProgress: {
        effectiveness: {
            type: Number,
            min: 1,
            max: 10
        },
        sideEffects: [String],
        improvements: [String],
        patientFeedback: String,
        doctorNotes: String
    },
    notifications: [{
        type: {
            type: String,
            enum: ['pre-procedure', 'post-procedure', 'reminder', 'follow-up']
        },
        message: String,
        scheduledFor: Date,
        sent: {
            type: Boolean,
            default: false
        },
        sentAt: Date,
        channel: {
            type: String,
            enum: ['email', 'sms', 'in-app']
        }
    }],
    payment: {
        amount: Number,
        status: {
            type: String,
            enum: ['pending', 'paid', 'refunded'],
            default: 'pending'
        },
        paymentMethod: String,
        transactionId: String,
        paidAt: Date
    },
    followUpRequired: {
        type: Boolean,
        default: false
    },
    nextAppointment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment',
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Appointment = mongoose.model("Appointment", AppointmentSchema);
module.exports = Appointment;
