const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');
const { getDashboard } = require('../services/adminService');

const router = express.Router();

router.get(
  '/dashboard',
  authenticate,
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    const dashboard = await getDashboard();
    res.json({ dashboard });
  })
);

module.exports = router;
