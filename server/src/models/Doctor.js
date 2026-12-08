const mongoose = require('mongoose');

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    specialization: { type: String, required: true, trim: true },
    qualification: { type: String, trim: true },
    experience: { type: Number, min: 0, default: 0 },
    fee: { type: Number, min: 0, default: 0 },
    availableDays: [{ type: String, enum: DAYS }],
    // 24h "HH:MM" start times, e.g. ["10:00", "10:30"]
    slots: [{ type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ }],
  },
  { timestamps: true }
);

doctorSchema.index({ department: 1 });

module.exports = mongoose.model('Doctor', doctorSchema);
module.exports.DAYS = DAYS;
