import type { FastifyInstance } from 'fastify';

import { isAdmin, privateEndpoint } from '../../shared/types/authentication.js';
import { UserController } from './Usercontroller.js';
import { getDatabaseProvider } from '../../shared/index.js';

type IdRoute = { Params: { id: string } };

const userController = new UserController(getDatabaseProvider());

export default async function userRoutes(server: FastifyInstance) {
  server.post('/login', (request, reply) =>
    userController.login(request, reply),
  );

  server.get('/user/me', { preHandler: privateEndpoint }, (request, reply) =>
    userController.currentUser(request, reply),
  );

  server.get<{ Params: { cep: string } }>('/cep/:cep', (request, reply) =>
    userController.buscarCep(request, reply),
  );

  server.post('/create/user/admin', { preHandler: isAdmin }, (request, reply) =>
    userController.registerAdmin(request, reply),
  );

  server.post('/create/user/regular', (request, reply) =>
    userController.registerRegular(request, reply),
  );

  server.get('/user', { preHandler: isAdmin }, (request, reply) =>
    userController.list(request, reply),
  );

  server.put<IdRoute>(
    '/user/:id',
    { preHandler: privateEndpoint },
    (request, reply) => userController.update(request, reply),
  );

  server.delete<IdRoute>(
    '/user/:id',
    { preHandler: privateEndpoint },
    (request, reply) => userController.destroy(request, reply),
  );
}
