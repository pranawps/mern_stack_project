const bcrypt = require('bcryptjs');
const Setting = require('../models/Setting');
const Admin = require('../models/Admin');

const getSettings = async (_req, res) => {
  let setting = await Setting.findOne();
  if (!setting) {
    setting = await Setting.create({ companyName: 'My Company', companyLogo: '' });
  }
  return res.json(setting);
};

const updateSettings = async (req, res) => {
  let setting = await Setting.findOne();
  if (!setting) {
    setting = new Setting();
  }

  setting.companyName = req.body.companyName ?? setting.companyName;
  setting.companyLogo = req.body.companyLogo ?? setting.companyLogo;
  await setting.save();

  return res.json(setting);
};

const updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current and new password are required' });
  }

  const admin = await Admin.findById(req.admin.id);
  if (!admin) {
    return res.status(404).json({ message: 'Admin not found' });
  }

  const matched = await bcrypt.compare(currentPassword, admin.password);
  if (!matched) {
    return res.status(401).json({ message: 'Current password is incorrect' });
  }

  admin.password = await bcrypt.hash(newPassword, 10);
  await admin.save();

  return res.json({ message: 'Password updated successfully' });
};

module.exports = { getSettings, updateSettings, updatePassword };
