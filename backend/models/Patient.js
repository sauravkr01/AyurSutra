const mongoose = require("mongoose");
const schema = mongoose.Schema;

const PatientSchema = new schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    image: {
        type: String,
        default: "https://tse3.mm.bing.net/th?id=OIF.n8JW6H%2fNWSRBVN%2bElWVZXg&pid=Api&P=0&h=220",
        set: (v) => v === "" ? "https://tse3.mm.bing.net/th?id=OIF.n8JW6H%2fNWSRBVN%2bElWVZXg&pid=Api&P=0&h=220" : v,
    },
    contact: {
        type: String,
        required: true,
    },
    blood_group: {
        type: String,
        required: true,
    },
    age: {
        type: Number,
        required: true,
    },
    gender: {
        type: String,
        required: true,
        enum: ['male', 'female', 'other'],
    },
    location: {
        type: String,
        required: true,
    },
    medicalHistory: [{
        condition: String,
        diagnosisDate: Date,
        status: {
            type: String,
            enum: ['active', 'resolved', 'chronic'],
            default: 'active'
        }
    }],
    currentTherapy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Therapy',
        default: null
    },
    therapyProgress: {
        currentLevel: {
            type: Number,
            default: 0
        },
        completedTherapies: [{
            therapyType: String,
            completionDate: Date,
            effectiveness: Number, // 1-10 scale
            sideEffects: [String],
            improvements: [String]
        }],
        healthScore: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        }
    },
    preferences: {
        notificationChannels: [{
            type: String,
            enum: ['email', 'sms', 'in-app'],
            default: ['email', 'in-app']
        }],
        preferredTimeSlots: [String],
        emergencyContact: {
            name: String,
            phone: String,
            relationship: String
        }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Patient = mongoose.model("Patient", PatientSchema);
module.exports = Patient;