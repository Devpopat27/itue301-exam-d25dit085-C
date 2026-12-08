// Run: npm run seed  -> inserts 3 doctors (1 unavailable) + 1 doctor login + 1 patient
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  const doctors = await Doctor.insertMany([
    { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Neha Patel', specialization: 'Pediatrics', consultationFee: 600, isAvailable: false },
  ]);
  console.log('Doctors:', doctors.map((d) => `${d.name} (${d._id})`).join(', '));

  const password = await bcrypt.hash('doctor123', 10);
  await User.deleteMany({ email: { $in: ['doctor@medislot.com', 'patient@medislot.com'] } });
  await User.create({ name: 'Dr. Asha Mehta', email: 'doctor@medislot.com', password, phone: '9876543210', role: 'doctor' });
  await User.create({
    name: 'Test Patient',
    email: 'patient@medislot.com',
    password: await bcrypt.hash('patient123', 10),
    phone: '9123456780',
    role: 'patient',
  });
  console.log('Users: doctor@medislot.com / doctor123, patient@medislot.com / patient123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
