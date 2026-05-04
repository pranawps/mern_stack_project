const Attendance = require('../models/Attendance');

const getAttendance = async (req, res) => {
  const { date } = req.query;
  const query = {};
  if (date) query.date = date;

  const records = await Attendance.find(query).populate('employee').sort({ date: -1, createdAt: -1 });
  return res.json(records);
};

const markAttendance = async (req, res) => {
  const { employee, date, status } = req.body;
  if (!employee || !date || !status) {
    return res.status(400).json({ message: 'employee, date, and status are required' });
  }

  const record = await Attendance.findOneAndUpdate(
    { employee, date },
    { employee, date, status },
    { upsert: true, new: true }
  ).populate('employee');

  return res.json(record);
};

module.exports = { getAttendance, markAttendance };
