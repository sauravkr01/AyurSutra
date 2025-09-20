const Therapy = require('../models/Therapy');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

// Get all therapies
const getAllTherapies = async (req, res) => {
    try {
        const therapies = await Therapy.find({ isActive: true }).sort({ level: 1 });
        res.json(therapies);
    } catch (error) {
        console.error('Error fetching therapies:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get therapy by ID
const getTherapyById = async (req, res) => {
    try {
        const { therapyId } = req.params;
        const therapy = await Therapy.findById(therapyId);

        if (!therapy) {
            return res.status(404).json({ message: 'Therapy not found' });
        }

        res.json(therapy);
    } catch (error) {
        console.error('Error fetching therapy:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get therapy progress visualization data
const getTherapyProgressData = async (req, res) => {
    try {
        const patientId = req.user.patientId;
        const patient = await Patient.findById(patientId);

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        const completedTherapies = patient.therapyProgress.completedTherapies;
        
        const progressData = {
            overallHealthScore: patient.therapyProgress.healthScore,
            currentLevel: patient.therapyProgress.currentLevel,
            completedCount: completedTherapies.length,
            totalTherapies: 5,
            therapyEffectiveness: completedTherapies.map(t => ({
                therapyType: t.therapyType,
                effectiveness: t.effectiveness,
                completionDate: t.completionDate,
                improvements: t.improvements,
                sideEffects: t.sideEffects
            })),
            upcomingMilestones: []
        };

        const allTherapies = await Therapy.find({ isActive: true }).sort({ level: 1 });
        const completedTherapyNames = completedTherapies.map(t => t.therapyType);
        
        progressData.upcomingMilestones = allTherapies
            .filter(therapy => !completedTherapyNames.includes(therapy.name))
            .map(therapy => ({
                therapyName: therapy.name,
                level: therapy.level,
                description: therapy.description,
                expectedBenefits: therapy.expectedBenefits
            }));

        res.json(progressData);
    } catch (error) {
        console.error('Error fetching therapy progress data:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Initialize default therapies
const initializeDefaultTherapies = async (req, res) => {
    try {
        const defaultTherapies = [
            {
                name: 'Vamana',
                description: 'Therapeutic vomiting to eliminate Kapha dosha',
                duration: 7,
                level: 1,
                prerequisites: [],
                contraindications: ['pregnancy', 'heart disease', 'hypertension'],
                preProcedureInstructions: {
                    dietaryRestrictions: ['Avoid heavy foods', 'Light diet only'],
                    lifestyleModifications: ['Rest', 'Avoid stress'],
                    medications: ['Stop blood thinners'],
                    duration: 3
                },
                postProcedureInstructions: {
                    dietaryRecommendations: ['Light meals', 'Warm water'],
                    lifestyleGuidelines: ['Rest for 24 hours', 'Avoid cold exposure'],
                    followUpSchedule: [
                        { day: 1, activity: 'Rest', description: 'Complete bed rest' },
                        { day: 3, activity: 'Light diet', description: 'Start with light meals' }
                    ],
                    duration: 7
                },
                expectedBenefits: ['Detoxification', 'Improved digestion', 'Weight management'],
                possibleSideEffects: [
                    { effect: 'Nausea', severity: 'mild', duration: '2-4 hours', management: 'Rest and hydration' }
                ],
                equipment: ['Vomiting bowl', 'Medicinal herbs'],
                materials: ['Medicated ghee', 'Herbal preparations'],
                cost: 5000
            },
            {
                name: 'Virechana',
                description: 'Therapeutic purgation to eliminate Pitta dosha',
                duration: 10,
                level: 2,
                prerequisites: [{ therapyType: 'Vamana', required: true, description: 'Vamana must be completed first' }],
                contraindications: ['pregnancy', 'diarrhea', 'dehydration'],
                preProcedureInstructions: {
                    dietaryRestrictions: ['Avoid spicy foods', 'Light diet'],
                    lifestyleModifications: ['Rest', 'Avoid heat'],
                    medications: ['Stop laxatives'],
                    duration: 3
                },
                postProcedureInstructions: {
                    dietaryRecommendations: ['Bland diet', 'Plenty of fluids'],
                    lifestyleGuidelines: ['Rest for 48 hours', 'Avoid heat'],
                    followUpSchedule: [
                        { day: 1, activity: 'Rest', description: 'Complete bed rest' },
                        { day: 2, activity: 'Light diet', description: 'Start with bland foods' }
                    ],
                    duration: 10
                },
                expectedBenefits: ['Liver detoxification', 'Improved skin health', 'Digestive balance'],
                possibleSideEffects: [
                    { effect: 'Diarrhea', severity: 'moderate', duration: '4-6 hours', management: 'Hydration and rest' }
                ],
                equipment: ['Purification chamber', 'Monitoring equipment'],
                materials: ['Purgative herbs', 'Medicated oils'],
                cost: 6000
            },
            {
                name: 'Basti',
                description: 'Therapeutic enema to eliminate Vata dosha',
                duration: 15,
                level: 3,
                prerequisites: [
                    { therapyType: 'Vamana', required: true, description: 'Vamana must be completed first' },
                    { therapyType: 'Virechana', required: true, description: 'Virechana must be completed first' }
                ],
                contraindications: ['rectal bleeding', 'severe constipation'],
                preProcedureInstructions: {
                    dietaryRestrictions: ['Avoid heavy foods', 'Light diet'],
                    lifestyleModifications: ['Rest', 'Avoid cold'],
                    medications: ['Stop enemas'],
                    duration: 3
                },
                postProcedureInstructions: {
                    dietaryRecommendations: ['Warm foods', 'Digestive herbs'],
                    lifestyleGuidelines: ['Rest for 24 hours', 'Avoid cold exposure'],
                    followUpSchedule: [
                        { day: 1, activity: 'Rest', description: 'Complete bed rest' },
                        { day: 2, activity: 'Light activity', description: 'Gentle movement' }
                    ],
                    duration: 15
                },
                expectedBenefits: ['Joint health', 'Neurological balance', 'Digestive strength'],
                possibleSideEffects: [
                    { effect: 'Abdominal discomfort', severity: 'mild', duration: '2-3 hours', management: 'Rest and warmth' }
                ],
                equipment: ['Enema equipment', 'Monitoring devices'],
                materials: ['Medicated oils', 'Herbal decoctions'],
                cost: 8000
            },
            {
                name: 'Nasya',
                description: 'Nasal administration of medicated oils',
                duration: 7,
                level: 4,
                prerequisites: [
                    { therapyType: 'Vamana', required: true, description: 'Vamana must be completed first' },
                    { therapyType: 'Virechana', required: true, description: 'Virechana must be completed first' },
                    { therapyType: 'Basti', required: true, description: 'Basti must be completed first' }
                ],
                contraindications: ['nasal polyps', 'sinusitis'],
                preProcedureInstructions: {
                    dietaryRestrictions: ['Avoid cold foods'],
                    lifestyleModifications: ['Avoid cold exposure'],
                    medications: ['Stop nasal medications'],
                    duration: 2
                },
                postProcedureInstructions: {
                    dietaryRecommendations: ['Warm foods', 'Avoid cold'],
                    lifestyleGuidelines: ['Avoid cold exposure', 'Gentle head movements'],
                    followUpSchedule: [
                        { day: 1, activity: 'Rest', description: 'Avoid cold exposure' }
                    ],
                    duration: 7
                },
                expectedBenefits: ['Improved breathing', 'Mental clarity', 'Head and neck health'],
                possibleSideEffects: [
                    { effect: 'Nasal irritation', severity: 'mild', duration: '1-2 hours', management: 'Gentle cleaning' }
                ],
                equipment: ['Nasal dropper', 'Head support'],
                materials: ['Medicated oils', 'Nasal herbs'],
                cost: 4000
            },
            {
                name: 'Raktamokshana',
                description: 'Therapeutic bloodletting for purification',
                duration: 5,
                level: 5,
                prerequisites: [
                    { therapyType: 'Vamana', required: true, description: 'Vamana must be completed first' },
                    { therapyType: 'Virechana', required: true, description: 'Virechana must be completed first' },
                    { therapyType: 'Basti', required: true, description: 'Basti must be completed first' },
                    { therapyType: 'Nasya', required: true, description: 'Nasya must be completed first' }
                ],
                contraindications: ['anemia', 'bleeding disorders'],
                preProcedureInstructions: {
                    dietaryRestrictions: ['Avoid blood-thinning foods'],
                    lifestyleModifications: ['Rest', 'Avoid stress'],
                    medications: ['Stop blood thinners'],
                    duration: 3
                },
                postProcedureInstructions: {
                    dietaryRecommendations: ['Iron-rich foods', 'Plenty of fluids'],
                    lifestyleGuidelines: ['Rest for 48 hours', 'Avoid strenuous activity'],
                    followUpSchedule: [
                        { day: 1, activity: 'Rest', description: 'Complete bed rest' },
                        { day: 2, activity: 'Light activity', description: 'Gentle movement only' }
                    ],
                    duration: 5
                },
                expectedBenefits: ['Blood purification', 'Improved circulation', 'Skin health'],
                possibleSideEffects: [
                    { effect: 'Weakness', severity: 'moderate', duration: '1-2 days', management: 'Adequate nutrition and rest' }
                ],
                equipment: ['Bloodletting tools', 'Monitoring equipment'],
                materials: ['Sterile equipment', 'Antiseptic solutions'],
                cost: 7000
            }
        ];

        const existingTherapies = await Therapy.find({});
        if (existingTherapies.length === 0) {
            await Therapy.insertMany(defaultTherapies);
            res.json({ message: 'Default therapies initialized successfully' });
        } else {
            res.json({ message: 'Therapies already exist' });
        }
    } catch (error) {
        console.error('Error initializing therapies:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    getAllTherapies,
    getTherapyById,
    getTherapyProgressData,
    initializeDefaultTherapies
};
