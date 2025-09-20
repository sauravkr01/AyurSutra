const mongoose = require("mongoose");
const schema = mongoose.Schema;

const TherapySchema = new schema({
    name: {
        type: String,
        required: true,
        enum: ['Vamana', 'Virechana', 'Basti', 'Nasya', 'Raktamokshana']
    },
    description: {
        type: String,
        required: true
    },
    duration: {
        type: Number, // in days
        required: true
    },
    level: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    prerequisites: [{
        therapyType: String,
        required: Boolean,
        description: String
    }],
    contraindications: [String],
    preProcedureInstructions: {
        dietaryRestrictions: [String],
        lifestyleModifications: [String],
        medications: [String],
        duration: Number // days before therapy
    },
    postProcedureInstructions: {
        dietaryRecommendations: [String],
        lifestyleGuidelines: [String],
        followUpSchedule: [{
            day: Number,
            activity: String,
            description: String
        }],
        duration: Number // days after therapy
    },
    expectedBenefits: [String],
    possibleSideEffects: [{
        effect: String,
        severity: {
            type: String,
            enum: ['mild', 'moderate', 'severe']
        },
        duration: String,
        management: String
    }],
    equipment: [String],
    materials: [String],
    cost: {
        type: Number,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Therapy = mongoose.model("Therapy", TherapySchema);
module.exports = Therapy;
