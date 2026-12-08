// Fills the database with demo data. Run with: npm run seed
// WARNING: clears the existing collections first.
require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const User = require('./models/User');
const Department = require('./models/Department');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const MedicalRecord = require('./models/MedicalRecord');

const SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '16:00', '16:30', '17:00'];

async function seed() {
  await connectDB(process.env.MONGO_URI);

  await Promise.all([
    User.deleteMany(),
    Department.deleteMany(),
    Doctor.deleteMany(),
    Patient.deleteMany(),
    Appointment.deleteMany(),
    MedicalRecord.deleteMany(),
  ]);

  // create() runs the save hook so passwords get hashed (insertMany would skip it)
  await User.create({ name: 'Hospital Admin', email: 'admin@hms.com', password: 'admin123', role: 'admin' });

  const departments = await Department.create([
    { name: 'General Medicine', description: 'OPD and routine checkups' },
    { name: 'Cardiology', description: 'Heart and blood vessels' },
    { name: 'Orthopedics', description: 'Bones and joints' },
    { name: 'Pediatrics', description: 'Children under 14' },
    { name: 'Dermatology', description: 'Skin, hair and nails' },
  ]);

  const doctors = [
    { name: 'Dr. Ananya Rao', email: 'ananya@hms.com', dept: 0, specialization: 'General Physician', qualification: 'MBBS, MD', experience: 8, fee: 400 },
    { name: 'Dr. Vikram Mehta', email: 'vikram@hms.com', dept: 1, specialization: 'Cardiologist', qualification: 'MBBS, DM Cardiology', experience: 14, fee: 900 },
    { name: 'Dr. Sana Qureshi', email: 'sana@hms.com', dept: 2, specialization: 'Orthopedic Surgeon', qualification: 'MBBS, MS Ortho', experience: 10, fee: 700 },
    { name: 'Dr. Rohit Nair', email: 'rohit@hms.com', dept: 3, specialization: 'Pediatrician', qualification: 'MBBS, DCH', experience: 6, fee: 500 },
  ];

  for (const d of doctors) {
    const user = await User.create({ name: d.name, email: d.email, password: 'doctor123', role: 'doctor' });
    await Doctor.create({
      user: user._id,
      department: departments[d.dept]._id,
      specialization: d.specialization,
      qualification: d.qualification,
      experience: d.experience,
      fee: d.fee,
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      slots: SLOTS,
    });
  }

  const patientUser = await User.create({ name: 'Rahul Verma', email: 'rahul@hms.com', password: 'patient123', role: 'patient' });
  await Patient.create({ user: patientUser._id, gender: 'male', bloodGroup: 'B+', phone: '9876543210', dob: new Date('1998-05-12') });

  console.log('\nSeed complete. Login with:');
  console.log('  admin   -> admin@hms.com  / admin123');
  console.log('  doctor  -> ananya@hms.com / doctor123');
  console.log('  patient -> rahul@hms.com  / patient123\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
