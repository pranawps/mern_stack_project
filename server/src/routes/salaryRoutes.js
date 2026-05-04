const express = require('express');
const {
  getCurrentPayroll,
  setSalary,
  generateSalaryHistory,
  getSalaryHistory,
} = require('../controllers/salaryController');
const { authorizeRole } = require('../middleware/auth');

const router = express.Router();

router.get('/current', getCurrentPayroll);
router.post('/set-salary', authorizeRole('Boss'), setSalary);
router.post('/generate', authorizeRole('Boss'), generateSalaryHistory);
router.get('/history', getSalaryHistory);

module.exports = router;
