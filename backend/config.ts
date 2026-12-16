import  fastify  from 'fastify';
import fastifyStatic from '@fastify/static';
import fastifyCookie from '@fastify/cookie';
import fastifySession from '@fastify/session';
import { v4 as uuidv4 } from 'uuid';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fastifyCors from '@fastify/cors';

export { fastify, fastifyStatic, fastifyCookie, fastifySession, fastifyCors, uuidv4, path, fileURLToPath };
