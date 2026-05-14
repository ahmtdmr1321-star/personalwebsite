const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');
const { driverSchema } = require('../validation/schemas');
const { listDrivers, upsertDriver } = require('../services/userService');

const router = express.Router();

router.get(
  '/',
  authenticate,
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    const active = req.query.active === undefined ? undefined : req.query.active === 'true';
    const drivers = await listDrivers({ active });
    res.json({ drivers });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    const data = driverSchema.parse(req.body);
    const driver = await upsertDriver(null, data);
    res.status(201).json({ driver });
  })
);

router.put(
  '/:driverId',
  authenticate,
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    const data = driverSchema.parse(req.body);
    const driver = await upsertDriver(req.params.driverId, data);
    res.json({ driver });
  })
);

module.exports = router;
