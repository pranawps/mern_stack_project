const Leave = require('../models/Leave');

const populateLeave = (query) =>
  query.populate('requester', 'email role').populate('employee', 'name email');

const getLeaves = async (req, res) => {
  const { id, role } = req.admin;
  const mine = req.query.mine === 'true';

  let filter = {};

  if (mine) {
    filter = { requester: id };
  } else if (role === 'EmployeeAdmin') {
    filter = { requester: id };
  } else if (role === 'Manager') {
    filter = { requesterRole: 'EmployeeAdmin' };
  }

  const leaves = await populateLeave(Leave.find(filter).sort({ createdAt: -1 }));
  return res.json(leaves);
};

const requestLeave = async (req, res) => {
  const { id, role } = req.admin;

  if (role === 'Boss') {
    return res.status(403).json({ message: 'Boss does not submit leave requests' });
  }

  const { startDate, endDate, reason, employeeId } = req.body;

  const leaveData = {
    requester: id,
    requesterRole: role,
    startDate,
    endDate,
    reason,
  };

  if (role === 'EmployeeAdmin' && employeeId) {
    leaveData.employee = employeeId;
  }

  const leave = await Leave.create(leaveData);
  const populated = await populateLeave(Leave.findById(leave._id));
  return res.status(201).json(populated);
};

const updateLeaveStatus = async (req, res) => {
  const { status } = req.body;
  const { role } = req.admin;

  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  if (role === 'EmployeeAdmin') {
    return res.status(403).json({ message: 'Employees cannot approve or reject leave requests' });
  }

  const leave = await populateLeave(Leave.findById(req.params.id));
  if (!leave) {
    return res.status(404).json({ message: 'Leave request not found' });
  }

  if (role === 'Manager' && leave.requesterRole !== 'EmployeeAdmin') {
    return res.status(403).json({ message: 'Managers can only review employee leave requests' });
  }
  if (role === 'Boss' && leave.requesterRole !== 'Manager') {
    return res.status(403).json({ message: 'Boss can only review manager leave requests' });
  }

  leave.status = status;
  leave.reviewedAt = new Date();
  leave.reviewedBy = req.admin.email;
  await leave.save();

  const updated = await populateLeave(Leave.findById(leave._id));
  return res.json(updated);
};

module.exports = { getLeaves, requestLeave, updateLeaveStatus };
