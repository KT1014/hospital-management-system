const Department = require('../models/Department');
const Doctor = require('../models/Doctor');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find().sort({ name: 1 }).lean();
  res.json(departments);
});

const createDepartment = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const department = await Department.create({ name, description });
  res.status(201).json(department);
});

const updateDepartment = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const department = await Department.findByIdAndUpdate(
    req.params.id,
    { name, description },
    { new: true, runValidators: true }
  );
  if (!department) throw new ApiError(404, 'Department not found');
  res.json(department);
});

const deleteDepartment = asyncHandler(async (req, res) => {
  // don't leave doctors pointing to a department that no longer exists
  const inUse = await Doctor.exists({ department: req.params.id });
  if (inUse) throw new ApiError(400, 'Move or remove the doctors in this department first');

  const department = await Department.findByIdAndDelete(req.params.id);
  if (!department) throw new ApiError(404, 'Department not found');
  res.json({ message: 'Department deleted' });
});

module.exports = { listDepartments, createDepartment, updateDepartment, deleteDepartment };
