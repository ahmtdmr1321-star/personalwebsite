const { pool } = require('../db/pool');
const { ApiError } = require('../utils/apiError');
const { estimateRevenueCents } = require('../utils/pricing');
const { RideStatus, driverTransitions } = require('../utils/rideStatus');

function mapRide(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    customerId: row.customer_id,
    driverId: row.driver_id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    pickup: {
      address: row.pickup_address,
      placeId: row.pickup_place_id,
      lat: row.pickup_lat === null ? null : Number(row.pickup_lat),
      lng: row.pickup_lng === null ? null : Number(row.pickup_lng)
    },
    destination: {
      address: row.destination_address,
      placeId: row.destination_place_id,
      lat: row.destination_lat === null ? null : Number(row.destination_lat),
      lng: row.destination_lng === null ? null : Number(row.destination_lng)
    },
    distanceMeters: row.distance_meters,
    durationSeconds: row.duration_seconds,
    status: row.status,
    estimatedRevenueCents: row.estimated_revenue_cents,
    acceptedAt: row.accepted_at,
    driverEnRouteAt: row.driver_en_route_at,
    arrivedAt: row.arrived_at,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    cancelledAt: row.cancelled_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    driver: row.driver_user_id
      ? {
          id: row.driver_id,
          userId: row.driver_user_id,
          firstName: row.driver_first_name,
          lastName: row.driver_last_name,
          phone: row.driver_phone,
          vehicleModel: row.vehicle_model,
          vehiclePlate: row.vehicle_plate,
          currentLat: row.current_lat === null ? null : Number(row.current_lat),
          currentLng: row.current_lng === null ? null : Number(row.current_lng),
          lastLocationAt: row.last_location_at
        }
      : null
  };
}

const rideSelect = `
  SELECT r.*,
         d.user_id AS driver_user_id, d.vehicle_model, d.vehicle_plate,
         d.current_lat, d.current_lng, d.last_location_at,
         du.first_name AS driver_first_name, du.last_name AS driver_last_name, du.phone AS driver_phone
    FROM rides r
    LEFT JOIN drivers d ON d.id = r.driver_id
    LEFT JOIN users du ON du.id = d.user_id
`;

async function createRide(payload, customerId = null) {
  const revenue = estimateRevenueCents(payload.distanceMeters);
  const { rows } = await pool.query(
    `INSERT INTO rides (
       customer_id, first_name, last_name, email, phone,
       pickup_address, pickup_place_id, pickup_lat, pickup_lng,
       destination_address, destination_place_id, destination_lat, destination_lng,
       distance_meters, duration_seconds, estimated_revenue_cents
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
     RETURNING *`,
    [
      customerId,
      payload.firstName,
      payload.lastName,
      payload.email.toLowerCase(),
      payload.phone,
      payload.pickupAddress,
      payload.pickupPlaceId || null,
      payload.pickupLat || null,
      payload.pickupLng || null,
      payload.destinationAddress,
      payload.destinationPlaceId || null,
      payload.destinationLat || null,
      payload.destinationLng || null,
      payload.distanceMeters || null,
      payload.durationSeconds || null,
      revenue
    ]
  );

  await pool.query(
    `INSERT INTO ride_status_events (ride_id, actor_id, status, note)
     VALUES ($1, $2, $3, $4)`,
    [rows[0].id, customerId, RideStatus.WAITING, 'Taxi-Anfrage erstellt']
  );

  return getRideById(rows[0].id);
}

async function getRideById(rideId) {
  const { rows } = await pool.query(`${rideSelect} WHERE r.id = $1`, [rideId]);
  return mapRide(rows[0]);
}

async function listRides({ status, customerId, driverId, search, limit = 100 } = {}) {
  const filters = [];
  const values = [];

  if (status) {
    values.push(status);
    filters.push(`r.status = $${values.length}`);
  }

  if (customerId) {
    values.push(customerId);
    filters.push(`r.customer_id = $${values.length}`);
  }

  if (driverId) {
    values.push(driverId);
    filters.push(`r.driver_id = $${values.length}`);
  }

  if (search) {
    values.push(`%${search.toLowerCase()}%`);
    filters.push(`(
      LOWER(r.first_name || ' ' || r.last_name) LIKE $${values.length}
      OR LOWER(r.email) LIKE $${values.length}
      OR LOWER(r.pickup_address) LIKE $${values.length}
      OR LOWER(r.destination_address) LIKE $${values.length}
    )`);
  }

  values.push(limit);
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const { rows } = await pool.query(
    `${rideSelect} ${where} ORDER BY r.created_at DESC LIMIT $${values.length}`,
    values
  );

  return rows.map(mapRide);
}

async function updateRideStatus({ rideId, actorId, driverId, status, note }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query('SELECT * FROM rides WHERE id = $1 FOR UPDATE', [rideId]);
    const ride = rows[0];

    if (!ride) {
      throw new ApiError(404, 'Fahrt wurde nicht gefunden.');
    }

    if (driverId && ride.driver_id && ride.driver_id !== driverId) {
      throw new ApiError(403, 'Diese Fahrt ist einem anderen Fahrer zugewiesen.');
    }

    const timestampColumn = driverTransitions[status]?.[0];
    const assignments = ['status = $2', 'updated_at = NOW()'];
    const values = [rideId, status];

    if (status === RideStatus.ACCEPTED && driverId) {
      values.push(driverId);
      assignments.push(`driver_id = $${values.length}`);
      assignments.push('accepted_at = COALESCE(accepted_at, NOW())');
    } else if (timestampColumn) {
      assignments.push(`${timestampColumn} = COALESCE(${timestampColumn}, NOW())`);
    }

    if ([RideStatus.COMPLETED, RideStatus.REJECTED, RideStatus.CANCELLED].includes(status) && ride.driver_id) {
      await client.query('UPDATE drivers SET available = TRUE, updated_at = NOW() WHERE id = $1', [
        ride.driver_id
      ]);
    }

    if (status === RideStatus.ACCEPTED && driverId) {
      await client.query('UPDATE drivers SET available = FALSE, updated_at = NOW() WHERE id = $1', [driverId]);
    }

    const updated = await client.query(
      `UPDATE rides SET ${assignments.join(', ')} WHERE id = $1 RETURNING *`,
      values
    );

    await client.query(
      `INSERT INTO ride_status_events (ride_id, actor_id, status, note)
       VALUES ($1, $2, $3, $4)`,
      [rideId, actorId, status, note || null]
    );

    await client.query('COMMIT');
    return getRideById(updated.rows[0].id);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function saveDriverLocation({ driverId, rideId, lat, lng, heading, speed }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `UPDATE drivers
          SET current_lat = $2, current_lng = $3, last_location_at = NOW(), updated_at = NOW()
        WHERE id = $1`,
      [driverId, lat, lng]
    );

    const { rows } = await client.query(
      `INSERT INTO driver_locations (driver_id, ride_id, lat, lng, heading, speed)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [driverId, rideId || null, lat, lng, heading || null, speed || null]
    );
    await client.query('COMMIT');

    return {
      id: rows[0].id,
      driverId,
      rideId: rideId || null,
      lat,
      lng,
      heading: heading || null,
      speed: speed || null,
      createdAt: rows[0].created_at
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  createRide,
  getRideById,
  listRides,
  updateRideStatus,
  saveDriverLocation,
  mapRide
};
