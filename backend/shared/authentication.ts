import type { FastifyReply, FastifyRequest } from 'fastify';
import { databaseStrategy, getDatabaseProvider } from './databaseStrategy';
import { Response } from './types';
import { User } from '../modules/user/entities';

export const ADMIN = 'administracao';

async function getUser(request: FastifyRequest): Promise<Response<User>> {
  const provider = getDatabaseProvider();
  const db = databaseStrategy[provider]().user;

  const user = request.session.get('usuario');

  if (!user) {
    return {
      isFail: true,
      error: {
        message: 'Usuário não autenticado',
      },
    };
  }

  const dbUser = await db.findById(user.id);

  if (dbUser.isFail) {
    return {
      isFail: true,
      error: {
        message: 'Usuário não autenticado',
      },
    };
  }

  return {
    isFail: false,
    success: {
      value: dbUser.success?.value as User,
    },
  };
}

export async function privateEndpoint(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const user = await getUser(request);
  if (user.isFail) {
    return reply.code(401).send({ message: user.error?.message });
  }
}

export async function isAdmin(request: FastifyRequest, reply: FastifyReply) {
  const user = await getUser(request);
  if (user.isFail) {
    return reply.code(401).send({ message: user.error?.message });
  }

  if (!user.success?.value.isAdmin) {
    return reply
      .code(401)
      .send({ message: 'Usuário não autenticado como administrador' });
  }
}

export async function requireLoginApi(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (!request.session.get('usuario')) {
    return reply.code(401).send({ message: 'Usuário não autenticado' });
  }
}

export async function requireAdminApi(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  return await isAdmin(request, reply);
}

export async function requireLoginPage(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (!request.session.get('usuario')) {
    return reply.redirect('/');
  }
}

export async function requireAdminPage(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  return isAdmin(request, reply);
}

export async function requireBookListApi(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (!request.session.get('usuario')) {
    return reply.code(401).send({ message: 'Usuário não autenticado' });
  }

  const query = request.query as { inactive?: string };

  if (query.inactive === 'true') {
    return reply.code(403).send({ message: 'Acesso restrito à administração' });
  }

  return await isAdmin(request, reply);
}
