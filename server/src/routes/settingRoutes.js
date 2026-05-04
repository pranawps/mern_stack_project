const express = require('express');
const { getSettings, updateSettings, updatePassword } = require('../controllers/settingController');
const { authorizeRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', getSettings);
router.put('/', authorizeRole('Boss'), updateSettings);
router.put('/password', authorizeRole('Boss'), updatePassword);

module.exports = router;
