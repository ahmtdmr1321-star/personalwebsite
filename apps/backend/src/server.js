const http = require('http');
const app = require('./app');
const env = require('./config/env');
const { initSocket } = require('./realtime/socket');

const server = http.createServer(app);
initSocket(server, env.corsOrigins);

server.listen(env.port, () => {
  console.log(`MrDrive Landau API läuft auf Port ${env.port}.`);
});
