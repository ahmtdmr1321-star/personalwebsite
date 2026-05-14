const { z } = require('zod');

const email = z.string().email('Bitte eine gültige E-Mail-Adresse eingeben.');
const password = z.string().min(6, 'Das Passwort muss mindestens 6 Zeichen lang sein.');
const uuid = z.string().uuid('Ungültige ID.');

const registerSchema = z.object({
  firstName: z.string().min(1, 'Vorname ist erforderlich.'),
  lastName: z.string().min(1, 'Nachname ist erforderlich.'),
  email,
  phone: z.string().min(3, 'Telefonnummer ist erforderlich.'),
  password,
  role: z.enum(['CUSTOMER', 'DRIVER']).optional()
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Passwort ist erforderlich.')
});

const createRideSchema = z.object({
  firstName: z.string().min(1, 'Vorname ist erforderlich.'),
  lastName: z.string().min(1, 'Nachname ist erforderlich.'),
  email,
  phone: z.string().min(3, 'Telefonnummer ist erforderlich.'),
  pickupAddress: z.string().min(3, 'Abholadresse ist erforderlich.'),
  pickupPlaceId: z.string().optional(),
  pickupLat: z.number().optional(),
  pickupLng: z.number().optional(),
  destinationAddress: z.string().min(3, 'Zieladresse ist erforderlich.'),
  destinationPlaceId: z.string().optional(),
  destinationLat: z.number().optional(),
  destinationLng: z.number().optional(),
  distanceMeters: z.number().int().nonnegative().optional(),
  durationSeconds: z.number().int().nonnegative().optional()
});

const updateRideStatusSchema = z.object({
  status: z.enum([
    'ANGENOMMEN',
    'FAHRER_UNTERWEGS',
    'ANGEKOMMEN',
    'FAHRT_GESTARTET',
    'FAHRT_BEENDET',
    'ABGELEHNT',
    'STORNIERT'
  ]),
  note: z.string().optional()
});

const locationSchema = z.object({
  rideId: uuid.optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  heading: z.number().optional(),
  speed: z.number().optional()
});

const driverSchema = z.object({
  firstName: z.string().min(1, 'Vorname ist erforderlich.'),
  lastName: z.string().min(1, 'Nachname ist erforderlich.'),
  email,
  phone: z.string().optional(),
  password: password.optional(),
  licenseNumber: z.string().optional(),
  vehicleModel: z.string().optional(),
  vehiclePlate: z.string().optional(),
  active: z.boolean().optional(),
  available: z.boolean().optional()
});

const userStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'BLOCKED'])
});

module.exports = {
  registerSchema,
  loginSchema,
  createRideSchema,
  updateRideStatusSchema,
  locationSchema,
  driverSchema,
  userStatusSchema
};
