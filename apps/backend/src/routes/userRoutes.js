const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');
const { userStatusSchema } = require('../validation/schemas');
const { listUsers, updateUserStatus, deleteUser } = require('../services/userService');

const router = express.Router();

router.get(
  '/',
  authenticate,
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    const users = await listUsers({ search: req.query.search, role: req.query.role });
    res.json({ users });
  })
);

router.patch(
  '/:userId/status',
  authenticate,
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    const data = userStatusSchema.parse(req.body);
    const user = await updateUserStatus(req.params.userId, data.status);
    res.json({ user });
  })
);

router.delete(
  '/:userId',
  authenticate,
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    await deleteUser(req.params.userId);
    res.status(204).send();
  })
);

module.exports = router;
