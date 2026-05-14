const { Server } = require('socket.io');
const { authenticateSocket } = require('../middleware/auth');
const { locationSchema } = require('../validation/schemas');
const { saveDriverLocation } = require('../services/rideService');

let io;

function initSocket(server, corsOrigins) {
  io = new Server(server, {
    cors: {
      origin: corsOrigins.includes('*') ? '*' : corsOrigins,
      credentials: true
    }
  });

  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    const { user } = socket;
    socket.join(`user:${user.id}`);

    if (user.role === 'ADMIN') {
      socket.join('admins');
    }

    if (user.role === 'DRIVER' && user.driver_id) {
      socket.join('drivers');
      socket.join(`driver:${user.driver_id}`);
    }

    socket.on('ride:join', (rideId) => {
      if (rideId) {
        socket.join(`ride:${rideId}`);
      }
    });

    socket.on('driver:location', async (payload, callback) => {
      try {
        if (user.role !== 'DRIVER' || !user.driver_id) {
          throw new Error('Nur Fahrer können Standortdaten senden.');
        }

        const data = locationSchema.parse(payload);
        const location = await saveDriverLocation({
          driverId: user.driver_id,
          rideId: data.rideId,
          lat: data.lat,
          lng: data.lng,
          heading: data.heading,
          speed: data.speed
        });

        if (data.rideId) {
          io.to(`ride:${data.rideId}`).emit('driver:location', location);
        }
        io.to('admins').emit('driver:location', location);
        callback?.({ ok: true, location });
      } catch (error) {
        callback?.({ ok: false, message: error.message });
      }
    });
  });

  return io;
}

function getIo() {
  return io;
}

function emitRideCreated(ride) {
  io?.to('drivers').to('admins').emit('ride:created', ride);
}

function emitRideUpdated(ride) {
  io?.to(`ride:${ride.id}`).to('drivers').to('admins').emit('ride:updated', ride);
  if (ride.customerId) {
    io?.to(`user:${ride.customerId}`).emit('ride:updated', ride);
  }
}

module.exports = {
  initSocket,
  getIo,
  emitRideCreated,
  emitRideUpdated
};
