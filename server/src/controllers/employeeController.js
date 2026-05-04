const Employee = require("../models/Employee");

const getEmployees = async (_req, res) => {
  const employees = await Employee.find()
    .populate("department")
    .sort({ createdAt: -1 });
  return res.json(employees);
};

const createEmployee = async (req, res) => {
  const employee = await Employee.create(req.body);
  const populated = await employee.populate("department");
  return res.status(201).json(populated);
};

const updateEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  }).populate("department");
  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }
  return res.json(employee);
};

const deleteEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id);
  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }
  return res.json({ message: "Employee deleted" });
};

module.exports = {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
