const bcrypt = require('bcryptjs');
const { pool } = require('../db/pool');
const { ApiError } = require('../utils/apiError');

function mapUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    driver: row.driver_id
      ? {
          id: row.driver_id,
          licenseNumber: row.license_number,
          vehicleModel: row.vehicle_model,
          vehiclePlate: row.vehicle_plate,
          active: row.active,
          available: row.available,
          currentLat: row.current_lat === null ? null : Number(row.current_lat),
          currentLng: row.current_lng === null ? null : Number(row.current_lng),
          lastLocationAt: row.last_location_at
        }
      : null
  };
}

const userSelect = `
  SELECT u.*,
         d.id AS driver_id, d.license_number, d.vehicle_model, d.vehicle_plate,
         d.active, d.available, d.current_lat, d.current_lng, d.last_location_at
    FROM users u
    LEFT JOIN drivers d ON d.user_id = u.id
`;

async function createUser({ firstName, lastName, email, phone, password, role = 'CUSTOMER' }) {
  const passwordHash = password ? await bcrypt.hash(password, 12) : null;
  const { rows } = await pool.query(
    `INSERT INTO users (first_name, last_name, email, phone, password_hash, role)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [firstName, lastName, email.toLowerCase(), phone || null, passwordHash, role]
  );

  return mapUser(rows[0]);
}

async function findUserByEmail(email) {
  const { rows } = await pool.query(`${userSelect} WHERE LOWER(u.email) = LOWER($1)`, [email]);
  return rows[0] || null;
}

async function verifyPassword(email, password) {
  const user = await findUserByEmail(email);

  if (!user || !user.password_hash) {
    throw new ApiError(401, 'E-Mail oder Passwort ist falsch.');
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new ApiError(401, 'E-Mail oder Passwort ist falsch.');
  }

  if (user.status === 'BLOCKED' || user.status === 'INACTIVE') {
    throw new ApiError(403, 'Benutzerkonto ist gesperrt oder inaktiv.');
  }

  return mapUser(user);
}

async function listUsers({ search, role } = {}) {
  const filters = [];
  const values = [];

  if (role) {
    values.push(role);
    filters.push(`u.role = $${values.length}`);
  }

  if (search) {
    values.push(`%${search.toLowerCase()}%`);
    filters.push(`(
      LOWER(u.first_name || ' ' || u.last_name) LIKE $${values.length}
      OR LOWER(u.email) LIKE $${values.length}
      OR LOWER(COALESCE(u.phone, '')) LIKE $${values.length}
    )`);
  }

  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const { rows } = await pool.query(`${userSelect} ${where} ORDER BY u.created_at DESC`, values);
  return rows.map(mapUser);
}

async function updateUserStatus(userId, status) {
  const { rows } = await pool.query(
    `UPDATE users SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
    [userId, status]
  );

  if (!rows[0]) {
    throw new ApiError(404, 'Benutzer wurde nicht gefunden.');
  }

  return mapUser(rows[0]);
}

async function deleteUser(userId) {
  const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [userId]);

  if (!rowCount) {
    throw new ApiError(404, 'Benutzer wurde nicht gefunden.');
  }
}

async function upsertDriver(driverId, payload) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let userId = null;
    if (driverId) {
      const existing = await client.query('SELECT user_id FROM drivers WHERE id = $1', [driverId]);
      if (!existing.rows[0]) {
        throw new ApiError(404, 'Fahrer wurde nicht gefunden.');
      }
      userId = existing.rows[0].user_id;
    }

    const passwordHash = payload.password ? await bcrypt.hash(payload.password, 12) : null;

    if (userId) {
      const values = [
        userId,
        payload.firstName,
        payload.lastName,
        payload.email.toLowerCase(),
        payload.phone || null
      ];
      let passwordSql = '';

      if (passwordHash) {
        values.push(passwordHash);
        passwordSql = `, password_hash = $${values.length}`;
      }

      await client.query(
        `UPDATE users
            SET first_name = $2, last_name = $3, email = $4, phone = $5${passwordSql}, updated_at = NOW()
          WHERE id = $1`,
        values
      );
    } else {
      const created = await client.query(
        `INSERT INTO users (first_name, last_name, email, phone, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, 'DRIVER')
         RETURNING id`,
        [
          payload.firstName,
          payload.lastName,
          payload.email.toLowerCase(),
          payload.phone || null,
          passwordHash || (await bcrypt.hash('Fahrer123!', 12))
        ]
      );
      userId = created.rows[0].id;
    }

    if (driverId) {
      await client.query(
        `UPDATE drivers
            SET license_number = $2, vehicle_model = $3, vehicle_plate = $4,
                active = COALESCE($5, active), available = COALESCE($6, available), updated_at = NOW()
          WHERE id = $1`,
        [
          driverId,
          payload.licenseNumber || null,
          payload.vehicleModel || null,
          payload.vehiclePlate || null,
          payload.active,
          payload.available
        ]
      );
    } else {
      const created = await client.query(
        `INSERT INTO drivers (user_id, license_number, vehicle_model, vehicle_plate, active, available)
         VALUES ($1, $2, $3, $4, COALESCE($5, TRUE), COALESCE($6, TRUE))
         RETURNING id`,
        [
          userId,
          payload.licenseNumber || null,
          payload.vehicleModel || null,
          payload.vehiclePlate || null,
          payload.active,
          payload.available
        ]
      );
      driverId = created.rows[0].id;
    }

    await client.query('COMMIT');
    return getDriver(driverId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function getDriver(driverId) {
  const { rows } = await pool.query(`${userSelect} WHERE d.id = $1`, [driverId]);
  return mapUser(rows[0]);
}

async function listDrivers({ active } = {}) {
  const values = [];
  const filters = ["u.role = 'DRIVER'"];

  if (typeof active === 'boolean') {
    values.push(active);
    filters.push(`d.active = $${values.length}`);
  }

  const { rows } = await pool.query(
    `${userSelect} WHERE ${filters.join(' AND ')} ORDER BY u.created_at DESC`,
    values
  );
  return rows.map(mapUser);
}

module.exports = {
  createUser,
  verifyPassword,
  listUsers,
  updateUserStatus,
  deleteUser,
  upsertDriver,
  listDrivers,
  getDriver,
  mapUser
};
