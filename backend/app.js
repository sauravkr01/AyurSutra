const express = require("express");
const path = require("path"); // frontend serve ke liye
const cors = require("cors");
const mongoose = require("mongoose");
const cron = require("node-cron");

// Import routes
const patientRoutes = require("./routes/patientRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const therapyRoutes = require("./routes/therapyRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

// Import services
const notificationService = require("./services/notificationService");

const app = express(); // MUST be before any app.use

const MONGO_URL = 'mongodb+srv://Saurav:DmVZQkQZzKLIJIp6@cluster0.9mnew.mongodb.net/AyurSutra?retryWrites=true&w=majority';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
main()
.then(() => {
    console.log("Connected to MongoDB");
})
.catch((error) => {
    console.log("Error connecting to MongoDB:", error);
});

async function main() {
    await mongoose.connect(MONGO_URL);
}

// Routes
app.use("/api/patients", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/therapies", therapyRoutes);
app.use("/api/appointments", appointmentRoutes);

// Health check endpoint
app.get("/", (req, res) => {
    res.json({ 
        message: "AyurSutra Panchakarma Management System API",
        status: "running",
        version: "1.0.0"
    });
});

// Initialize default therapies endpoint
app.post("/api/init-therapies", async (req, res) => {
    // ... tumhara existing code ...
});

// Schedule notification processing every minute
cron.schedule('* * * * *', () => {
    notificationService.sendScheduledNotifications();
});

// ------------------- FRONTEND SERVE BLOCK -------------------
app.use(express.static(path.join(__dirname, "../frontend/dist")));

app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
});
// -------------------------------------------------------------

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
