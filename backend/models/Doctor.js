const mongoose = require("mongoose");
const schema = mongoose.Schema;

const DoctorSchema = new schema({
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
    },
    contact: {
        type: String,
        required: true,
    },
    specialization: {
        type: String,
        required: true,
        enum: ['Panchakarma', 'General Ayurveda', 'Rasayana', 'Kayachikitsa'],
        default: 'Panchakarma'
    },
    qualifications: [{
        degree: String,
        institution: String,
        year: Number
    }],
    experience: {
        type: Number,
        required: true,
        min: 0
    },
    licenseNumber: {
        type: String,
        required: true,
        unique: true
    },
    clinicAddress: {
        street: String,
        city: String,
        state: String,
        pincode: String,
        country: {
            type: String,
            default: 'India'
        }
    },
    workingHours: {
        start: String,
        end: String,
        days: [{
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        }]
    },
    consultationFee: {
        type: Number,
        required: true
    },
    availableSlots: [{
        date: Date,
        timeSlots: [{
            startTime: String,
            endTime: String,
            isBooked: {
                type: Boolean,
                default: false
            },
            patientId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Patient',
                default: null
            }
        }]
    }],
    ratings: {
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        count: {
            type: Number,
            default: 0
        },
        reviews: [{
            patientId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Patient'
            },
            rating: Number,
            comment: String,
            date: {
                type: Date,
                default: Date.now
            }
        }]
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Doctor = mongoose.model("Doctor", DoctorSchema);
module.exports = Doctor;
