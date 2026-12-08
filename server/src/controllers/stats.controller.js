const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Department = require('../models/Department');
const asyncHandler = require('../utils/asyncHandler');
const { todayUTC } = require('../utils/helpers');

// GET /api/stats (admin dashboard)
const getStats = asyncHandler(async (req, res) => {
  const today = todayUTC();

  const [userCounts, byStatus, todayCount, departments, byDepartment] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Appointment.countDocuments({ date: today, status: 'booked' }),
    Department.countDocuments(),
    Appointment.aggregate([
      { $lookup: { from: 'doctors', localField: 'doctor', foreignField: '_id', as: 'doc' } },
      { $unwind: '$doc' },
      { $group: { _id: '$doc.department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { _id: 0, department: '$dept.name', count: 1 } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));

  res.json({
    users: toMap(userCounts),
    appointments: toMap(byStatus),
    todayAppointments: todayCount,
    departments,
    byDepartment,
  });
});

module.exports = { getStats };
