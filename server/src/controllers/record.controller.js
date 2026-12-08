const MedicalRecord = require('../models/MedicalRecord');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const recordPopulate = [
  { path: 'doctor', select: 'user specialization', populate: { path: 'user', select: 'name' } },
  { path: 'patient', select: 'user', populate: { path: 'user', select: 'name' } },
  { path: 'appointment', select: 'date slot' },
];

// POST /api/records (doctor) - writes the prescription and closes the appointment
const createRecord = asyncHandler(async (req, res) => {
  const { appointmentId, diagnosis, symptoms, medicines, notes, followUpDate } = req.body;

  const doctor = await Doctor.findOne({ user: req.user._id }).select('_id').lean();
  const appointment = await Appointment.findById(appointmentId);

  if (!appointment) throw new ApiError(404, 'Appointment not found');
  if (!appointment.doctor.equals(doctor._id)) throw new ApiError(403, 'This is not your appointment');
  if (appointment.status === 'cancelled') throw new ApiError(400, 'Appointment was cancelled');

  const record = await MedicalRecord.create({
    appointment: appointment._id,
    patient: appointment.patient,
    doctor: doctor._id,
    diagnosis,
    symptoms,
    medicines,
    notes,
    followUpDate: followUpDate || undefined,
  });

  if (appointment.status !== 'completed') {
    appointment.status = 'completed';
    await appointment.save();
  }

  res.status(201).json(record);
});

// GET /api/records?patientId=...
// Patients get their own history. Doctors can only read records of patients
// who have booked with them. Admins are left out on purpose - running the
// hospital does not require reading medical history.
const listRecords = asyncHandler(async (req, res) => {
  let patientId;

  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ user: req.user._id }).select('_id').lean();
    patientId = patient?._id;
  } else {
    patientId = req.query.patientId;
    if (!patientId) throw new ApiError(400, 'patientId is required');

    const doctor = await Doctor.findOne({ user: req.user._id }).select('_id').lean();
    const treated = await Appointment.exists({ doctor: doctor._id, patient: patientId });
    if (!treated) throw new ApiError(403, 'You have no appointments with this patient');
  }

  const records = await MedicalRecord.find({ patient: patientId })
    .populate(recordPopulate)
    .sort({ createdAt: -1 })
    .lean();

  res.json(records);
});

module.exports = { createRecord, listRecords };
