const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) throw new ApiError(401, 'Not logged in');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Load the user again instead of trusting the token alone, so a deactivated
  // account loses access straight away and not only when the token expires.
  const user = await User.findById(decoded.id).select('name email role isActive').lean();
  if (!user || !user.isActive) throw new ApiError(401, 'Account not found or disabled');

  req.user = user;
  next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission for this action'));
  }
  next();
};

module.exports = { protect, authorize };
