const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  const users = [
    {
      email: process.env.ADMIN_EMAIL || 'boss@gmail.com',
      rawPassword: process.env.ADMIN_PASSWORD || 'boss123',
      role: 'Boss',
    },
    {
      email: 'manager@gmail.com',
      rawPassword: 'manager123',
      role: 'Manager',
    },
    {
      email: 'employee@gmail.com',
      rawPassword: 'employee123',
      role: 'EmployeeAdmin',
    },
  ];

  for (const user of users) {
    const existing = await Admin.findOne({ email: user.email.toLowerCase() });
    if (existing) {
      if (!existing.role) {
        existing.role = user.role;
        await existing.save();
      }
      continue;
    }
    const password = await bcrypt.hash(user.rawPassword, 10);
    await Admin.create({ email: user.email.toLowerCase(), password, role: user.role });
    console.log(`Created user: ${user.email} (${user.role})`);
  }
};

module.exports = seedAdmin;
