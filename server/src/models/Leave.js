const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    requesterRole: { type: String, enum: ['EmployeeAdmin', 'Manager'], required: true },
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    reviewedAt: { type: Date },
    reviewedBy: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Leave', leaveSchema);
