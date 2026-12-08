const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, parseDay, todayUTC, WEEK_DAYS } = require('../utils/helpers');

async function getProfileId(user) {
  const Model = user.role === 'doctor' ? Doctor : Patient;
  const profile = await Model.findOne({ user: user._id }).select('_id').lean();
  if (!profile) throw new ApiError(404, 'Profile not found');
  return profile._id;
}

// POST /api/appointments (patient)
const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, slot, reason } = req.body;

  const day = parseDay(date);
  if (!day) throw new ApiError(400, 'date must be in YYYY-MM-DD format');
  if (day < todayUTC()) throw new ApiError(400, 'Cannot book an appointment in the past');

  const doctor = await Doctor.findById(doctorId).populate('user', 'isActive').lean();
  if (!doctor || !doctor.user?.isActive) throw new ApiError(404, 'Doctor not available');

  if (!doctor.availableDays.includes(WEEK_DAYS[day.getUTCDay()])) {
    throw new ApiError(400, 'Doctor is not available on this day');
  }
  if (!doctor.slots.includes(slot)) throw new ApiError(400, 'Invalid time slot');

  const patientId = await getProfileId(req.user);

  try {
    const appointment = await Appointment.create({
      patient: patientId,
      doctor: doctor._id,
      date: day,
      slot,
      reason,
    });
    res.status(201).json(appointment);
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, 'This slot was just booked by someone else');
    throw err;
  }
});

// GET /api/appointments?status=booked&date=2025-03-14
// The same endpoint serves all three roles, the filter is scoped by role.
const listAppointments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.user.role === 'patient') filter.patient = await getProfileId(req.user);
  if (req.user.role === 'doctor') filter.doctor = await getProfileId(req.user);

  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) {
    const day = parseDay(req.query.date);
    if (!day) throw new ApiError(400, 'date must be in YYYY-MM-DD format');
    filter.date = day;
  }

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate({ path: 'patient', select: 'user gender dob', populate: { path: 'user', select: 'name' } })
      .populate({
        path: 'doctor',
        select: 'user specialization department',
        populate: [
          { path: 'user', select: 'name' },
          { path: 'department', select: 'name' },
        ],
      })
      .sort({ date: -1, slot: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Appointment.countDocuments(filter),
  ]);

  res.json({ data: appointments, page, pages: Math.ceil(total / limit) || 1, total });
});

// PATCH /api/appointments/:id/status { status: 'cancelled' | 'completed' }
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['cancelled', 'completed'].includes(status)) {
    throw new ApiError(400, 'Status must be cancelled or completed');
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new ApiError(404, 'Appointment not found');

  const { role } = req.user;
  if (role !== 'admin') {
    const profileId = await getProfileId(req.user);
    const owner = role === 'doctor' ? appointment.doctor : appointment.patient;
    if (!owner.equals(profileId)) throw new ApiError(403, 'This is not your appointment');
  }

  if (status === 'completed' && role !== 'doctor') {
    throw new ApiError(403, 'Only the doctor can mark an appointment as completed');
  }
  if (appointment.status !== 'booked') {
    throw new ApiError(400, `Appointment is already ${appointment.status}`);
  }

  appointment.status = status;
  await appointment.save();
  res.json(appointment);
});

module.exports = { bookAppointment, listAppointments, updateStatus };
