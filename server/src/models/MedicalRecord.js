const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dosage: { type: String, trim: true },     // e.g. 500mg
    frequency: { type: String, trim: true },  // e.g. 1-0-1
    days: { type: Number, min: 1 },
  },
  { _id: false }
);

const medicalRecordSchema = new mongoose.Schema(
  {
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    diagnosis: { type: String, required: [true, 'Diagnosis is required'], trim: true },
    symptoms: { type: String, trim: true },
    medicines: [medicineSchema],
    notes: { type: String, trim: true },
    followUpDate: Date,
  },
  { timestamps: true }
);

medicalRecordSchema.index({ patient: 1, createdAt: -1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
