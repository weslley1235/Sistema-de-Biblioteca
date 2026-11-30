import { fastify } from './config';

const server = fastify() /*({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true },
    },
  },
});
*/

export default server;