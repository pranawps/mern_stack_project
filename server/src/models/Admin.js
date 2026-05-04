const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['Boss', 'Manager', 'EmployeeAdmin'],
      default: 'Boss',
      required: true,
    },
    baseSalary: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', adminSchema);
