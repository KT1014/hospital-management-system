const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, escapeRegex } = require('../utils/helpers');

const EDITABLE = ['dob', 'gender', 'bloodGroup', 'phone', 'address', 'allergies'];

const getMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id }).populate('user', 'name email').lean();
  if (!patient) throw new ApiError(404, 'Patient profile not found');
  res.json(patient);
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const updates = {};
  EDITABLE.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  const patient = await Patient.findOneAndUpdate({ user: req.user._id }, updates, {
    new: true,
    runValidators: true,
  }).populate('user', 'name email');

  if (!patient) throw new ApiError(404, 'Patient profile not found');

  if (req.body.name) {
    await User.updateOne({ _id: req.user._id }, { name: req.body.name }, { runValidators: true });
    patient.user.name = req.body.name;
  }

  res.json(patient);
});

// GET /api/patients?q=rahul  (admin sees all, doctor sees only their own patients)
const listPatients = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id }).select('_id').lean();
    filter._id = { $in: await Appointment.distinct('patient', { doctor: doctor?._id }) };
  }

  if (req.query.q) {
    const users = await User.find({ role: 'patient', name: new RegExp(escapeRegex(req.query.q), 'i') })
      .select('_id')
      .lean();
    filter.user = { $in: users.map((u) => u._id) };
  }

  const [patients, total] = await Promise.all([
    Patient.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Patient.countDocuments(filter),
  ]);

  res.json({ data: patients, page, pages: Math.ceil(total / limit) || 1, total });
});

module.exports = { getMyProfile, updateMyProfile, listPatients };
