const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

const app = express();

// Request logger first so every incoming request and response time is recorded
app.use(requestLogger);
// Expose X-Cache header so browser clients (Task 2/5) can inspect cache HIT/MISS status
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());

// Versioned REST API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

// 404 handler for unmatched routes, followed by global error handler last
app.use(notFound);
app.use(errorHandler);

module.exports = app;
