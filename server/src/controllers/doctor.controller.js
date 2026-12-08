const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const Appointment = require('../models/Appointment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { parseDay, todayUTC, WEEK_DAYS } = require('../utils/helpers');

const PROFILE_FIELDS = ['department', 'specialization', 'qualification', 'experience', 'fee', 'availableDays', 'slots'];

function pick(body, fields) {
  return fields.reduce((out, key) => {
    if (body[key] !== undefined) out[key] = body[key];
    return out;
  }, {});
}

// POST /api/doctors (admin) - creates the login account and the doctor profile
const createDoctor = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw new ApiError(400, 'Name, email and password are required');

  const department = await Department.exists({ _id: req.body.department });
  if (!department) throw new ApiError(400, 'Department does not exist');

  const user = await User.create({ name, email, password, role: 'doctor' });

  let doctor;
  try {
    doctor = await Doctor.create({ user: user._id, ...pick(req.body, PROFILE_FIELDS) });
  } catch (err) {
    await User.deleteOne({ _id: user._id });
    throw err;
  }

  res.status(201).json(doctor);
});

// GET /api/doctors?department=<id>
const listDoctors = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.department) filter.department = req.query.department;

  const doctors = await Doctor.find(filter)
    .populate({ path: 'user', select: 'name email isActive', match: { isActive: true } })
    .populate('department', 'name')
    .sort({ createdAt: -1 })
    .lean();

  // populate "match" sets user to null for disabled accounts, drop those
  res.json(doctors.filter((d) => d.user));
});

const getDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id)
    .populate('user', 'name email')
    .populate('department', 'name')
    .lean();
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  res.json(doctor);
});

// PUT /api/doctors/:id (admin)
const updateDoctor = asyncHandler(async (req, res) => {
  const updates = pick(req.body, PROFILE_FIELDS);

  if (updates.department && !(await Department.exists({ _id: updates.department }))) {
    throw new ApiError(400, 'Department does not exist');
  }

  const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  res.json(doctor);
});

// PATCH /api/doctors/me/availability (doctor) - doctors manage their own timetable
const updateMyAvailability = asyncHandler(async (req, res) => {
  const updates = pick(req.body, ['availableDays', 'slots']);
  if (updates.slots) updates.slots = [...new Set(updates.slots)].sort();

  const doctor = await Doctor.findOneAndUpdate({ user: req.user._id }, updates, {
    new: true,
    runValidators: true,
  });
  if (!doctor) throw new ApiError(404, 'Doctor profile not found');
  res.json(doctor);
});

// GET /api/doctors/:id/slots?date=2025-03-14
// Returns the slots on that day which are not booked yet.
const getFreeSlots = asyncHandler(async (req, res) => {
  const day = parseDay(req.query.date);
  if (!day) throw new ApiError(400, 'date must be in YYYY-MM-DD format');
  if (day < todayUTC()) return res.json({ date: req.query.date, slots: [] });

  const doctor = await Doctor.findById(req.params.id).select('availableDays slots').lean();
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  if (!doctor.availableDays.includes(WEEK_DAYS[day.getUTCDay()])) {
    return res.json({ date: req.query.date, slots: [] });
  }

  const booked = await Appointment.find({ doctor: doctor._id, date: day, status: 'booked' })
    .select('slot -_id')
    .lean();
  const taken = new Set(booked.map((a) => a.slot));

  res.json({ date: req.query.date, slots: doctor.slots.filter((s) => !taken.has(s)) });
});

module.exports = { createDoctor, listDoctors, getDoctor, updateDoctor, updateMyAvailability, getFreeSlots };
