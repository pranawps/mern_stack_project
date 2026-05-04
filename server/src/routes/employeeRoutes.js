const express = require('express');
const {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} = require('../controllers/employeeController');
const { authorizeRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', getEmployees);
router.post('/', authorizeRole('Boss', 'Manager'), createEmployee);
router.put('/:id', authorizeRole('Boss', 'Manager'), updateEmployee);
router.delete('/:id', authorizeRole('Boss', 'Manager'), deleteEmployee);

module.exports = router;
