const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: true }, // stored as 00:00 UTC of that day
    slot: { type: String, required: true },
    reason: { type: String, trim: true, maxlength: 300 },
    status: { type: String, enum: ['booked', 'completed', 'cancelled'], default: 'booked' },
  },
  { timestamps: true }
);

// One active booking per doctor per slot. The check is done by MongoDB itself,
// so two requests arriving at the same moment can't both get the slot.
// Cancelled appointments are left out so the slot can be booked again.
appointmentSchema.index(
  { doctor: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: 'booked' } }
);

// used by the "my appointments" lists for patients and doctors
appointmentSchema.index({ patient: 1, date: -1 });
appointmentSchema.index({ doctor: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
