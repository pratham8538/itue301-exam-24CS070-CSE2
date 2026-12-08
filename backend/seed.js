require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
const Appointment = require('./models/Appointment');

const utcMidnightOffset = (daysOffset = 0) => {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysOffset)
  );
};

const seedData = async () => {
  await connectDB();

  await Doctor.deleteMany({});
  const doctors = await Doctor.insertMany([
    {
      name: 'Dr. Ananya Sharma',
      specialization: 'Cardiology',
      consultationFee: 800,
      isAvailable: true,
    },
    {
      name: 'Dr. Rohan Patel',
      specialization: 'Dermatology',
      consultationFee: 500,
      isAvailable: true,
    },
    {
      name: 'Dr. Meera Nair',
      specialization: 'Orthopedics',
      consultationFee: 700,
      isAvailable: true,
    },
    {
      name: 'Dr. Vikram Desai',
      specialization: 'Neurology',
      consultationFee: 1000,
      isAvailable: false,
    },
  ]);

  const doctorPassword = await bcrypt.hash('Doctor@123', 10);
  await User.findOneAndUpdate(
    { email: 'doctor@medislot.com' },
    {
      name: 'Dr. Ananya Sharma',
      email: 'doctor@medislot.com',
      password: doctorPassword,
      phone: '9876543210',
      role: 'doctor',
    },
    { upsert: true, new: true }
  );

  const patientPassword = await bcrypt.hash('Patient@123', 10);
  const patient = await User.findOneAndUpdate(
    { email: 'patient@medislot.com' },
    {
      name: 'Aarav Mehta',
      email: 'patient@medislot.com',
      password: patientPassword,
      phone: '9123456789',
      role: 'patient',
    },
    { upsert: true, new: true }
  );

  // Seed sample appointments across all 5 statuses and both visit types
  await Appointment.deleteMany({ patientId: patient._id });
  const appointments = await Appointment.insertMany([
    {
      appointmentNo: 'MS100101',
      patientId: patient._id,
      doctorId: doctors[0]._id,
      date: utcMidnightOffset(2),
      timeSlot: '10:00',
      visitType: 'video',
      fee: Math.round(doctors[0].consultationFee * 0.8),
      status: 'booked',
    },
    {
      appointmentNo: 'MS100102',
      patientId: patient._id,
      doctorId: doctors[1]._id,
      date: utcMidnightOffset(1),
      timeSlot: '11:30',
      visitType: 'in-person',
      fee: doctors[1].consultationFee,
      status: 'checked-in',
    },
    {
      appointmentNo: 'MS100103',
      patientId: patient._id,
      doctorId: doctors[2]._id,
      date: utcMidnightOffset(0),
      timeSlot: '09:30',
      visitType: 'video',
      fee: Math.round(doctors[2].consultationFee * 0.8),
      status: 'in-consultation',
    },
    {
      appointmentNo: 'MS100104',
      patientId: patient._id,
      doctorId: doctors[0]._id,
      date: utcMidnightOffset(-2),
      timeSlot: '12:00',
      visitType: 'in-person',
      fee: doctors[0].consultationFee,
      status: 'completed',
    },
    {
      appointmentNo: 'MS100105',
      patientId: patient._id,
      doctorId: doctors[1]._id,
      date: utcMidnightOffset(-1),
      timeSlot: '10:30',
      visitType: 'video',
      fee: Math.round(doctors[1].consultationFee * 0.8),
      status: 'cancelled',
    },
  ]);

  console.log(
    `Seeded ${doctors.length} doctors, sample doctor/patient users, and ${appointments.length} appointments.`
  );
  await mongoose.disconnect();
};

seedData()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
