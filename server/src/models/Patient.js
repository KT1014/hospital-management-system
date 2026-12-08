const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    dob: Date,
    gender: { type: String, enum: ['male', 'female', 'other'] },
    bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
    phone: { type: String, trim: true, match: [/^[0-9+\- ]{7,15}$/, 'Phone number is not valid'] },
    address: { type: String, trim: true, maxlength: 200 },
    allergies: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
