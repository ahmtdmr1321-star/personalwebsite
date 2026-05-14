const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { pool } = require('../db/pool');
const { ApiError } = require('../utils/apiError');

async function loadUser(userId) {
  const { rows } = await pool.query(
    `SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.role, u.status,
            d.id AS driver_id, d.active AS driver_active, d.available AS driver_available
       FROM users u
       LEFT JOIN drivers d ON d.user_id = u.id
      WHERE u.id = $1`,
    [userId]
  );

  return rows[0];
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function getBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }

  return header.slice('Bearer '.length);
}

async function authenticate(req, res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) {
      throw new ApiError(401, 'Authentifizierung erforderlich.');
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await loadUser(payload.sub);

    if (!user || user.status === 'BLOCKED') {
      throw new ApiError(401, 'Benutzerkonto ist nicht verfügbar.');
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    return next(new ApiError(401, 'Ungültiges oder abgelaufenes Token.'));
  }
}

async function optionalAuthenticate(req, res, next) {
  const token = getBearerToken(req);
  if (!token) {
    return next();
  }

  return authenticate(req, res, next);
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Keine Berechtigung für diese Aktion.'));
    }
    return next();
  };
}

async function authenticateSocket(socket, next) {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new ApiError(401, 'Socket-Authentifizierung erforderlich.');
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await loadUser(payload.sub);

    if (!user || user.status === 'BLOCKED') {
      throw new ApiError(401, 'Benutzerkonto ist nicht verfügbar.');
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Socket-Authentifizierung fehlgeschlagen.'));
  }
}

module.exports = {
  authenticate,
  optionalAuthenticate,
  requireRole,
  authenticateSocket,
  signToken,
  loadUser
};
