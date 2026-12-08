const express = require('express');
const {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

// Patient appointment creation and listing
router.post('/', authGuard, authorize('patient'), validateAppointment, createAppointment);
router.get('/my', authGuard, authorize('patient'), getMyAppointments);

// Owner-checked appointment cancellation (403 if requester is not the booking patient)
router.patch('/:id/cancel', authGuard, cancelAppointment);

// Doctor-only forward status transition
router.patch('/:id/status', authGuard, authorize('doctor'), updateAppointmentStatus);

module.exports = router;
