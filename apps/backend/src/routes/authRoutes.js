const express = require('express');
const { ApiError } = require('../utils/apiError');
const { asyncHandler } = require('../utils/asyncHandler');
const { registerSchema, loginSchema } = require('../validation/schemas');
const { createUser, verifyPassword } = require('../services/userService');
const { authenticate, signToken } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    const user = await createUser(data).catch((error) => {
      if (error.code === '23505') {
        throw new ApiError(409, 'Diese E-Mail-Adresse ist bereits registriert.');
      }
      throw error;
    });
    const token = signToken(user);
    res.status(201).json({ user, token });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const user = await verifyPassword(data.email, data.password);
    const token = signToken(user);
    res.json({ user, token });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);

module.exports = router;
