const express = require('express');
const { getAttendance, markAttendance } = require('../controllers/attendanceController');
const { authorizeRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', getAttendance);
router.post('/', authorizeRole('Manager', 'EmployeeAdmin'), markAttendance);

module.exports = router;
