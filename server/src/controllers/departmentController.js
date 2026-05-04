const Department = require('../models/Department');
const Employee = require('../models/Employee');

const getDepartments = async (_req, res) => {
  const departments = await Department.find().sort({ createdAt: -1 });
  return res.json(departments);
};

const createDepartment = async (req, res) => {
  const department = await Department.create(req.body);
  return res.status(201).json(department);
};

const updateDepartment = async (req, res) => {
  const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!department) {
    return res.status(404).json({ message: 'Department not found' });
  }
  return res.json(department);
};

const deleteDepartment = async (req, res) => {
  const linkedEmployees = await Employee.countDocuments({ department: req.params.id });
  if (linkedEmployees > 0) {
    return res.status(400).json({ message: 'Cannot delete department linked to employees' });
  }

  const department = await Department.findByIdAndDelete(req.params.id);
  if (!department) {
    return res.status(404).json({ message: 'Department not found' });
  }

  return res.json({ message: 'Department deleted' });
};

module.exports = { getDepartments, createDepartment, updateDepartment, deleteDepartment };
