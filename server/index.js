require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initializeDb } = require('./database');
const authRoutes = require('./authRoutes');
const employeeRoutes = require('./employeeRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);

// Initialize DB and Start Server
initializeDb().then(() => {
    console.log('Database initialized');
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}).catch(err => {
    console.error('Failed to initialize database:', err);
});
