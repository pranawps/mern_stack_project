const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const connectDb = require('./config/db');
const seedAdmin = require('./utils/seedAdmin');
const { requireAuth } = require('./middleware/auth');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const salaryRoutes = require('./routes/salaryRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const settingRoutes = require('./routes/settingRoutes');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', requireAuth, dashboardRoutes);
app.use('/api/employees', requireAuth, employeeRoutes);
app.use('/api/departments', requireAuth, departmentRoutes);
app.use('/api/leaves', requireAuth, leaveRoutes);
app.use('/api/salaries', requireAuth, salaryRoutes);
app.use('/api/attendance', requireAuth, attendanceRoutes);
app.use('/api/settings', requireAuth, settingRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Duplicate value is not allowed' });
  }
  return res.status(500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 8000;

const start = async () => {
  try {
    await connectDb();
    await seedAdmin();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
