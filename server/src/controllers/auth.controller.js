const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || 'admin@hms.com';

// Only patients can sign up on their own. Doctors are added by the admin.
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, gender, dob } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email and password are required');
  }

  const exists = await User.exists({ email: String(email).toLowerCase() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password, role: 'patient' });

  try {
    await Patient.create({ user: user._id, phone, gender, dob });
  } catch (err) {
    // keep users and patients in sync if the profile fails validation
    await User.deleteOne({ _id: user._id });
    throw err;
  }

  res.status(201).json({ token: signToken(user), user });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');

  // same message for both cases so the API doesn't reveal which emails exist
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) {
    throw new ApiError(403, `Your account has been disabled. Please contact ${SUPPORT_EMAIL} for support.`);
  }

  res.json({ token: signToken(user), user });
});

const me = asyncHandler(async (req, res) => {
  let profile = null;

  if (req.user.role === 'patient') {
    profile = await Patient.findOne({ user: req.user._id }).lean();
  } else if (req.user.role === 'doctor') {
    profile = await Doctor.findOne({ user: req.user._id }).populate('department', 'name').lean();
  }

  res.json({ user: req.user, profile });
});

module.exports = { register, login, me };
