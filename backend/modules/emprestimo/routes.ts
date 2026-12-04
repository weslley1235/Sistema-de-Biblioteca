
import type { FastifyInstance } from 'fastify';

import { LoanController } from './Loancontroller';

import { requireLoginPage, requireLoginApi, requireAdminPage, requireAdminApi } from '../../shared/authentication';

type IdRoute = {
  Params: { id: string };
};

export default async function loanRoutes(server: FastifyInstance) {
  const loanController = new LoanController();

  server.get('/livros-emprestados',{ preHandler: requireAdminPage },(_request, reply) => reply.sendFile('index.html'));

  server.get('/livros-disponiveis',{ preHandler: requireLoginPage },(_request, reply) => reply.sendFile('index.html'));

  server.get('/novo-emprestimo',{ preHandler: requireLoginPage },(_request, reply) => reply.sendFile('index.html'));

  server.get('/emprestimo/livros-ativos',{ preHandler: requireLoginApi },(request, reply) => loanController.activeBooks(request, reply));

 
  server.post('/emprestimo',{ preHandler: requireLoginApi },(request, reply) => loanController.create(request, reply));

  server.get('/emprestimo',{ preHandler: requireAdminApi },(request, reply) => loanController.list(request, reply));

  server.put<IdRoute>('/emprestimo/:id',{ preHandler: requireAdminApi },(request, reply) => loanController.return(request, reply));

}
