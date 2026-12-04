
import { PostBookRepository } from './backend/modules/books/repositories/book.repository';
import {fastifyStatic,fastifyCookie,fastifySession,path,fileURLToPath} from './backend/config';
import {requireAdminPage,requireAdminApi,requireBookListApi,requireLoginApi} from './backend/shared/authentication';
import server from './backend/fastify';

import userRoutes from './backend/modules/user/routes';
import loanRoutes from './backend/modules/emprestimo/routes';

import { BookController } from './backend/modules/books/bookController';
import { getDatabaseProvider } from './backend/shared';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3333);

type FindRoute = { Params: { id: string } };

type ListRoute = { Querystring: { inactive?: string } };

type UpdateRoute = {
  Params: { id: string };
  Querystring: { reactivate?: string };
};

type DestroyRoute = {
  Params: { id: string };
  Querystring: { definitive?: string };
};

const bookRepository = new PostBookRepository();
const bookController = new BookController(getDatabaseProvider());

// Configurações

server.register(fastifyCookie);

server.register(fastifySession, {
  secret: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
  cookieName: 'bibliotecaSession',
  cookie: {
    secure: false,
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
  },
});

server.register(fastifyStatic, {
  root: path.join(__dirname, 'front', 'dist'),
});

server.register(fastifyStatic, {
  root: path.join(process.cwd(), 'node_modules/moment/min'),
  prefix: '/moment/',
  decorateReply: false,
});

server.get('/', (_request, reply) => reply.sendFile('index.html'));

server.get('/login', (_request, reply) => reply.sendFile('index.html'));

server.get('/cadastro-usu', (_request, reply) => reply.sendFile('index.html'));

server.get('/index', { preHandler: requireAdminPage }, (_request, reply) =>
  reply.sendFile('index.html'),
);

server.get('/usuarios', { preHandler: requireAdminPage }, (_request, reply) =>
  reply.sendFile('index.html'),
);

server.get(
  '/livros-inativos',
  { preHandler: requireAdminPage },
  (_request, reply) => reply.sendFile('index.html'),
);

// Usuários e empréstimos

server.register(userRoutes);
server.register(loanRoutes);

server.post('/livro', { preHandler: requireAdminApi }, (request, reply) => bookController.register(request, reply));

server.get<ListRoute>('/livro',{ preHandler: requireBookListApi },(request, reply) => bookController.list(request, reply));

server.get<FindRoute>('/livro/:id',{ preHandler: requireLoginApi },(request, reply) => bookController.detail(request, reply));

server.put<UpdateRoute>('/livro/:id',{ preHandler: requireAdminApi },(request, reply) => bookController.update(request, reply));

server.delete<DestroyRoute>('/livro/:id',{ preHandler: requireAdminApi },(request, reply) => bookController.destroy(request, reply));

// Logout

server.get('/logout', async (request, reply) => {
  await request.session.destroy();
  return reply.redirect('/');
});

// Iniciar servidor

try {
  await server.listen({ host: '0.0.0.0', port: PORT });
  console.log(`Servidor rodando na porta ${PORT}`);
} catch (error) {
  console.error('Erro ao iniciar o servidor:', error);
  process.exit(1);
}
