const express = require('express');
const { authenticate, optionalAuthenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/apiError');
const { createRideSchema, updateRideStatusSchema } = require('../validation/schemas');
const { createRide, getRideById, listRides, updateRideStatus } = require('../services/rideService');
const { emitRideCreated, emitRideUpdated } = require('../realtime/socket');

const router = express.Router();

router.post(
  '/',
  optionalAuthenticate,
  asyncHandler(async (req, res) => {
    const data = createRideSchema.parse(req.body);
    const customerId = req.user?.role === 'CUSTOMER' ? req.user.id : null;
    const ride = await createRide(data, customerId);
    emitRideCreated(ride);
    res.status(201).json({ ride });
  })
);

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { status, search } = req.query;
    const filters = { status, search };

    if (req.user.role === 'CUSTOMER') {
      filters.customerId = req.user.id;
    }

    if (req.user.role === 'DRIVER') {
      filters.driverId = req.user.driver_id;
    }

    const rides = await listRides(filters);
    res.json({ rides });
  })
);

router.get(
  '/incoming',
  authenticate,
  requireRole('DRIVER'),
  asyncHandler(async (req, res) => {
    const rides = await listRides({ status: 'WARTET_AUF_BESTAETIGUNG' });
    res.json({ rides });
  })
);

router.get(
  '/:rideId',
  authenticate,
  asyncHandler(async (req, res) => {
    const ride = await getRideById(req.params.rideId);
    if (!ride) {
      throw new ApiError(404, 'Fahrt wurde nicht gefunden.');
    }

    const isCustomer = req.user.role === 'CUSTOMER' && ride.customerId === req.user.id;
    const isDriver = req.user.role === 'DRIVER' && ride.driverId === req.user.driver_id;
    const isWaitingDriver = req.user.role === 'DRIVER' && ride.status === 'WARTET_AUF_BESTAETIGUNG';

    if (req.user.role !== 'ADMIN' && !isCustomer && !isDriver && !isWaitingDriver) {
      throw new ApiError(403, 'Keine Berechtigung für diese Fahrt.');
    }

    res.json({ ride });
  })
);

router.patch(
  '/:rideId/status',
  authenticate,
  requireRole('DRIVER', 'ADMIN'),
  asyncHandler(async (req, res) => {
    const data = updateRideStatusSchema.parse(req.body);
    const ride = await updateRideStatus({
      rideId: req.params.rideId,
      actorId: req.user.id,
      driverId: req.user.role === 'DRIVER' ? req.user.driver_id : undefined,
      status: data.status,
      note: data.note
    });
    emitRideUpdated(ride);
    res.json({ ride });
  })
);

module.exports = router;
