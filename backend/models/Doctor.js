const mongoose = require('mongoose');

// Schema representing clinic doctors and their consultation fees/availability
const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
    },
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required'],
      min: [100, 'Consultation fee must be at least 100'],
      max: [5000, 'Consultation fee cannot exceed 5000'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    // Force exact collection name 'Doctor'
    collection: 'Doctor',
  }
);

module.exports = mongoose.model('Doctor', doctorSchema);
