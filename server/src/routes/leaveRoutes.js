const express = require('express');
const { getLeaves, requestLeave, updateLeaveStatus } = require('../controllers/leaveController');
const { authorizeRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', getLeaves);
router.post('/', authorizeRole('EmployeeAdmin', 'Manager'), requestLeave);
router.patch('/:id/status', authorizeRole('Manager', 'Boss'), updateLeaveStatus);

module.exports = router;
