require('dotenv').config();
const { Server } = require('./configs');

const server = new Server();
server.listen();
