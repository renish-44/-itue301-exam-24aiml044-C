const mongoose = require('mongoose');

// Schema representing clinic users (patients, doctors, and admins)
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      // Exclude password hash from queries by default to prevent accidental leaks
      select: false,
    },
    phone: {
      type: String,
      match: [/^\d{10}$/, 'Phone number must be exactly 10 digits'],
    },
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin'],
      default: 'patient',
    },
  },
  {
    timestamps: true,
    // Force exact collection name 'User' instead of Mongoose's default lowercase plural 'users'
    collection: 'User',
  }
);

module.exports = mongoose.model('User', userSchema);
