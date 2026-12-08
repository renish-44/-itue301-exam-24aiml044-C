const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

/**
 * Seeds the database with initial doctors and demo doctor/patient user accounts.
 * Clears existing Doctor documents and the specific seeded User accounts first so
 * the script can be re-run idempotently without creating duplicate records.
 */
async function seedDatabase() {
  await connectDB();

  const seededEmails = ['doctor@medislot.com', 'patient@medislot.com'];

  await Doctor.deleteMany({});
  await User.deleteMany({ email: { $in: seededEmails } });

  const doctors = await Doctor.insertMany([
    {
      name: 'Dr. Ananya Sharma',
      specialization: 'Cardiology',
      consultationFee: 1200,
      isAvailable: true,
    },
    {
      name: 'Dr. Rohan Mehta',
      specialization: 'Dermatology',
      consultationFee: 800,
      isAvailable: true,
    },
    {
      name: 'Dr. Priya Nair',
      specialization: 'Pediatrics',
      consultationFee: 600,
      isAvailable: false,
    },
  ]);

  const [doctorPasswordHash, patientPasswordHash] = await Promise.all([
    bcrypt.hash('Doctor@123', 10),
    bcrypt.hash('Patient@123', 10),
  ]);

  const users = await User.insertMany([
    {
      name: 'Dr. Ananya Sharma',
      email: 'doctor@medislot.com',
      password: doctorPasswordHash,
      phone: '9876543210',
      role: 'doctor',
    },
    {
      name: 'Aarav Patel',
      email: 'patient@medislot.com',
      password: patientPasswordHash,
      phone: '9876543211',
      role: 'patient',
    },
  ]);

  console.log('Seeded Doctor IDs:');
  doctors.forEach((doc) => {
    console.log(`- ${doc.name} (${doc.specialization}, available=${doc.isAvailable}): ${doc._id}`);
  });

  console.log('Seeded User IDs:');
  users.forEach((usr) => {
    console.log(`- ${usr.email} (${usr.role}): ${usr._id}`);
  });

  await mongoose.connection.close();
  process.exit(0);
}

seedDatabase().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await mongoose.connection.close();
  process.exit(1);
});
