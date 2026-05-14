const dotenv = require('dotenv');

dotenv.config();

const required = ['DATABASE_URL', 'JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Umgebungsvariable ${key} fehlt.`);
  }
}

const parseOrigins = (value) =>
  (value || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN || '*'),
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
  defaultAdminEmail: process.env.DEFAULT_ADMIN_EMAIL || 'admin@mrdrive-landau.de',
  defaultAdminPassword: process.env.DEFAULT_ADMIN_PASSWORD || 'Admin123!'
};
