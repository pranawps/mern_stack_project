const mongoose = require('mongoose');

const salaryHistorySchema = new mongoose.Schema(
  {
    memberType: { type: String, enum: ['Employee', 'Manager'], required: true },
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    month: { type: String, required: true },
    baseSalary: { type: Number, required: true },
    allowances: { type: Number, required: true },
    deductions: { type: Number, required: true },
    netPay: { type: Number, required: true },
  },
  { timestamps: true }
);

salaryHistorySchema.index({ memberType: 1, employee: 1, month: 1 }, { unique: false });
salaryHistorySchema.index({ memberType: 1, admin: 1, month: 1 }, { unique: false });

module.exports = mongoose.model('SalaryHistory', salaryHistorySchema);
