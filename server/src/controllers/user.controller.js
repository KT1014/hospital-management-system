const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, escapeRegex } = require('../utils/helpers');

// GET /api/users?role=doctor&q=sharma&page=1
const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role isActive createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  res.json({ data: users, page, pages: Math.ceil(total / limit) || 1, total });
});

// PATCH /api/users/:id/status  { isActive: false }
const setUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') throw new ApiError(400, 'isActive must be true or false');

  if (String(req.params.id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot change the status of your own account');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive },
    { new: true, runValidators: true }
  ).select('name email role isActive');

  if (!user) throw new ApiError(404, 'User not found');
  res.json(user);
});

module.exports = { listUsers, setUserStatus };
