const mongoose = require('mongoose');
const { ALLOWED_SLOTS } = require('../utils/constants');

// Schema representing a booked clinic appointment linking a patient and a doctor
const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required'],
      unique: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID is required'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor ID is required'],
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String,
      enum: ALLOWED_SLOTS,
      required: [true, 'Time slot is required'],
    },
    visitType: {
      type: String,
      enum: ['in-person', 'video'],
      default: 'in-person',
    },
    fee: {
      type: Number,
      min: [0, 'Fee cannot be negative'],
    },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked',
    },
  },
  {
    timestamps: true,
    // Force exact collection name 'Appointment'
    collection: 'Appointment',
  }
);

// Unique partial index prevents double-booking the same doctor/date/timeSlot across concurrent
// requests or multiple server instances while allowing cancelled slots to be booked again
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] },
    },
  }
);

// Speeds up fetching a patient's appointment history sorted newest-first
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
