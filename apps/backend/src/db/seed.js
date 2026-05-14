const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { pool } = require('./pool');

async function seed() {
  const adminPassword = await bcrypt.hash(env.defaultAdminPassword, 12);
  const driverPassword = await bcrypt.hash('Fahrer123!', 12);

  await pool.query(
    `INSERT INTO users (first_name, last_name, email, phone, password_hash, role)
     VALUES ('Admin', 'Landau', $1, '+49 6341 000000', $2, 'ADMIN')
     ON CONFLICT (email) DO NOTHING`,
    [env.defaultAdminEmail.toLowerCase(), adminPassword]
  );

  const driver = await pool.query(
    `INSERT INTO users (first_name, last_name, email, phone, password_hash, role)
     VALUES ('Max', 'Fahrer', 'fahrer@mrdrive-landau.de', '+49 6341 111111', $1, 'DRIVER')
     ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
     RETURNING id`,
    [driverPassword]
  );

  await pool.query(
    `INSERT INTO drivers (user_id, license_number, vehicle_model, vehicle_plate, active, available)
     VALUES ($1, 'LD-MVP-001', 'Mercedes E-Klasse', 'LD MD 100', TRUE, TRUE)
     ON CONFLICT (user_id) DO NOTHING`,
    [driver.rows[0].id]
  );

  console.log('Demo-Daten wurden erstellt.');
}

seed()
  .catch((error) => {
    console.error('Seed fehlgeschlagen:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
