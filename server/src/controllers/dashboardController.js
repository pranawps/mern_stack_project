const Employee = require('../models/Employee');
const Leave = require('../models/Leave');

const getSummary = async (req, res) => {
  const isBoss = req.admin?.role === 'Boss';

  const [employeeAgg, pendingLeaves] = await Promise.all([
    Employee.aggregate([
      {
        $group: {
          _id: null,
          totalEmployees: { $sum: 1 },
          totalMonthlyPayroll: {
            $sum: { $subtract: [{ $add: ['$baseSalary', '$allowances'] }, '$deductions'] },
          },
        },
      },
    ]),
    Leave.countDocuments({ status: 'Pending' }),
  ]);

  const data = employeeAgg[0] || { totalEmployees: 0, totalMonthlyPayroll: 0 };

  return res.json({
    totalEmployees: data.totalEmployees,
    pendingLeaveRequests: pendingLeaves,
    totalMonthlyPayroll: isBoss ? data.totalMonthlyPayroll : null,
  });
};

module.exports = { getSummary };
