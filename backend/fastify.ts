import { fastify, fastifyCors } from './config.js';

const server = fastify();

server.register(fastifyCors, {
  origin: 'http://localhost:5173',
  credentials: true,
});

export default server;

