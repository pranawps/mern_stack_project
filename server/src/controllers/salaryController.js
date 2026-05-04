const Employee = require('../models/Employee');
const Admin = require('../models/Admin');
const SalaryHistory = require('../models/SalaryHistory');

const toMonthString = (inputMonth) => {
  if (inputMonth) return inputMonth;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const getCurrentPayroll = async (req, res) => {
  const { type } = req.query;
  const { role } = req.admin;

  if (type === 'Manager') {
    if (role === 'EmployeeAdmin') return res.status(403).json({ message: 'Access denied' });
    const managers = await Admin.find({ role: 'Manager' }).select('-password').sort({ createdAt: -1 });
    const payroll = managers.map((m) => ({
      ...m.toObject(),
      name: m.email,
      netPay: (m.baseSalary || 0) + (m.allowances || 0) - (m.deductions || 0),
    }));
    return res.json(payroll);
  }

  const employees = await Employee.find().populate('department').sort({ createdAt: -1 });
  const payroll = employees.map((emp) => ({
    ...emp.toObject(),
    netPay: emp.baseSalary + emp.allowances - emp.deductions,
  }));
  return res.json(payroll);
};

const setSalary = async (req, res) => {
  const { role } = req.admin;
  if (role !== 'Boss') return res.status(403).json({ message: 'Only Boss can set salaries' });

  const { memberId, memberType, baseSalary, allowances, deductions } = req.body;
  if (!memberId || !memberType) return res.status(400).json({ message: 'memberId and memberType are required' });

  if (memberType === 'Manager') {
    const admin = await Admin.findByIdAndUpdate(
      memberId,
      { baseSalary: Number(baseSalary || 0), allowances: Number(allowances || 0), deductions: Number(deductions || 0) },
      { new: true }
    ).select('-password');
    if (!admin) return res.status(404).json({ message: 'Manager not found' });
    return res.json({ ...admin.toObject(), netPay: admin.baseSalary + admin.allowances - admin.deductions });
  }

  const emp = await Employee.findByIdAndUpdate(
    memberId,
    { baseSalary: Number(baseSalary || 0), allowances: Number(allowances || 0), deductions: Number(deductions || 0) },
    { new: true }
  ).populate('department');
  if (!emp) return res.status(404).json({ message: 'Employee not found' });
  return res.json({ ...emp.toObject(), netPay: emp.baseSalary + emp.allowances - emp.deductions });
};

const generateSalaryHistory = async (req, res) => {
  const { role } = req.admin;
  if (role !== 'Boss') return res.status(403).json({ message: 'Only Boss can generate salary history' });

  const { type } = req.query;
  const month = toMonthString(req.body.month);

  if (type === 'Manager') {
    const managers = await Admin.find({ role: 'Manager' });
    const operations = managers.map((m) => {
      const baseSalary = m.baseSalary || 0;
      const allowances = m.allowances || 0;
      const deductions = m.deductions || 0;
      const netPay = baseSalary + allowances - deductions;
      return {
        updateOne: {
          filter: { memberType: 'Manager', admin: m._id, month },
          update: { memberType: 'Manager', admin: m._id, month, baseSalary, allowances, deductions, netPay },
          upsert: true,
        },
      };
    });
    if (operations.length > 0) await SalaryHistory.bulkWrite(operations);
    const generated = await SalaryHistory.find({ memberType: 'Manager', month }).populate('admin', '-password');
    return res.json({ month, records: generated });
  }

  const employees = await Employee.find();
  const operations = employees.map((emp) => {
    const baseSalary = emp.baseSalary;
    const allowances = emp.allowances;
    const deductions = emp.deductions;
    const netPay = baseSalary + allowances - deductions;
    return {
      updateOne: {
        filter: { memberType: 'Employee', employee: emp._id, month },
        update: { memberType: 'Employee', employee: emp._id, month, baseSalary, allowances, deductions, netPay },
        upsert: true,
      },
    };
  });
  if (operations.length > 0) await SalaryHistory.bulkWrite(operations);
  const generated = await SalaryHistory.find({ memberType: 'Employee', month }).populate({
    path: 'employee',
    populate: { path: 'department' },
  });
  return res.json({ month, records: generated });
};

const getSalaryHistory = async (req, res) => {
  const { month, type } = req.query;
  const { role } = req.admin;

  if (role === 'EmployeeAdmin') {
    const query = { memberType: 'Employee' };
    if (month) query.month = month;
    const records = await SalaryHistory.find(query)
      .populate({ path: 'employee', populate: { path: 'department' } })
      .sort({ month: -1, createdAt: -1 });
    return res.json(records);
  }

  const memberType = type || 'Employee';
  const query = { memberType };
  if (month) query.month = month;

  const records = await SalaryHistory.find(query)
    .populate({ path: 'employee', populate: { path: 'department' } })
    .populate('admin', '-password')
    .sort({ month: -1, createdAt: -1 });

  return res.json(records);
};

module.exports = { getCurrentPayroll, setSalary, generateSalaryHistory, getSalaryHistory };
