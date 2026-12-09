import type { ZodError } from 'zod';
import type { publicUser } from './usecases/types.js';
import type { FastifyReply, FastifyRequest } from 'fastify';

import {
  Axios,
  getDatabaseProvider,
  IHttpRequest,
  type DatabaseProvider,
} from '../../shared/index.js';
import {
  DestroyUserFactory,
  ListUsersFactory,
  LoginUserFactory,
  RegisterUserFactory,
  UpdateUserFactory,
} from './usecases/index.js';
import {
  userValidation,
  userLoginValidation,
  userUpdateValidation,
} from './validator.js';
import { GetAddressFactory } from './usecases/getAddress.js';

type IdParams = FastifyRequest<{
  Params: { id: string };
}>;

type CepParams = FastifyRequest<{
  Params: {
    cep: string;
  };
}>;

export class UserController {
  constructor(
    private readonly provider: DatabaseProvider = getDatabaseProvider(),
    private readonly httpRequest: IHttpRequest = new Axios(),
  ) {}

  private sendInvalidData(reply: FastifyReply, error: ZodError) {
    return reply.code(400).send({
      message: error.issues[0].message,
    });
  }

  private sendServerError(
    request: FastifyRequest,
    reply: FastifyReply,
    error: unknown,
    message: string,
  ) {
    request.log.error(error);

    return reply.code(500).send({ message });
  }

  private async startSession(request: FastifyRequest, user: publicUser) {
    request.session.set('usuario', user);
    await request.session.save();
  }

  public async registerAdmin(request: FastifyRequest, reply: FastifyReply) {
    try {
      const validation = userValidation(request.body);

      if (!validation.success) {
        return this.sendInvalidData(reply, validation.error);
      }

      const registerUserUsecase = RegisterUserFactory.factory(this.provider);
      const result = await registerUserUsecase.execute(validation.data);

      if (result.status !== 201 || !result.user) {
        return reply.code(result.status).send(result);
      }

      return reply.code(201).send({
        message: result.message,
        matricula: result.matricula,
      });
    } catch (error) {
      return this.sendServerError(
        request,
        reply,
        error,
        'Erro ao cadastrar usuário',
      );
    }
  }

  public async registerRegular(request: FastifyRequest, reply: FastifyReply) {
    try {
      const validation = userValidation(request.body);

      if (!validation.success) {
        return this.sendInvalidData(reply, validation.error);
      }

      if (validation.data.tipoUsu === 'administracao') {
        return reply.code(403).send({
          message: 'A criação de administradores exige uma sessão administrativa',
        });
      }

      const registerUserUsecase = RegisterUserFactory.factory(this.provider);
      const result = await registerUserUsecase.execute(validation.data);

      if (result.status !== 201 || !result.user) {
        return reply.code(result.status).send(result);
      }

      await this.startSession(request, result.user);

      return reply.code(201).send({
        message: result.message,
        matricula: result.matricula,
      });
    } catch (error) {
      return this.sendServerError(
        request,
        reply,
        error,
        'Erro ao cadastrar usuário',
      );
    }
  }

  public async buscarCep(request: CepParams, reply: FastifyReply) {
    const { cep } = request.params;

    if (!/^\d{8}$/.test(cep)) {
      return reply.code(400).send({
        message: 'O CEP deve conter 8 números',
      });
    }

    let getAddressUsecase = GetAddressFactory.factory(
      'brasil-api',
      this.httpRequest,
    );
    let response = await getAddressUsecase.execute(cep);

    if (response.isFail) {
      getAddressUsecase = GetAddressFactory.factory('viacep', this.httpRequest);
      response = await getAddressUsecase.execute(cep);

      if (response.isFail) {
        request.log.error(
          { message: response.error?.message },
          'Both CEP providers failed',
        );

        return reply.code(401).send({
          message: response.error?.message,
        });
      }
    }

    return reply.send(response.success?.value);
  }

  public async login(request: FastifyRequest, reply: FastifyReply) {
    try {
      const validation = userLoginValidation(request.body);

      if (!validation.success) {
        return this.sendInvalidData(reply, validation.error);
      }

      const { email, password, matricula, cpf } = validation.data;

      const loginUserUsecase = LoginUserFactory.factory(this.provider);
      const result = await loginUserUsecase.execute(
        email,
        password,
        matricula,
        cpf,
      );

      if (result.status !== 200 || !result.user) {
        return reply.code(result.status).send(result);
      }

      await this.startSession(request, result.user);

      return reply.send({
        message: result.message,
        tipoUsu: result.user.tipoUsu,
      });
    } catch (error) {
      return this.sendServerError(
        request,
        reply,
        error,
        'Erro ao realizar login',
      );
    }
  }

  public async update(request: IdParams, reply: FastifyReply) {
    try {
      const validation = userUpdateValidation(request.body);

      if (!validation.success) {
        return this.sendInvalidData(reply, validation.error);
      }

      const updateUserUsecase = UpdateUserFactory.factory(this.provider);
      const result = await updateUserUsecase.execute(
        request.params.id,
        validation.data,
      );

      if (result.status !== 200) {
        return reply.code(result.status).send(result);
      }

      return reply.send({ message: result.message });
    } catch (error) {
      return this.sendServerError(
        request,
        reply,
        error,
        'Erro ao atualizar usuário',
      );
    }
  }

  public async list(request: FastifyRequest, reply: FastifyReply) {
    try {
      const listUsersUsecase = ListUsersFactory.factory(this.provider);

      return reply.send(await listUsersUsecase.execute());
    } catch (error) {
      return this.sendServerError(
        request,
        reply,
        error,
        'Erro ao listar usuários',
      );
    }
  }

  public async currentUser(request: FastifyRequest, reply: FastifyReply) {
    try {
      const usuario = request.session.get('usuario');

      if (!usuario) {
        return reply.code(401).send({ message: 'Usuário não autenticado' });
      }

      const cpf = usuario.cpf;

      return reply.send({
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tel: usuario.tel,
        tipoUsu: usuario.tipoUsu,
        cep: usuario.cep,
        state: usuario.state,
        city: usuario.city,
        street: usuario.street,
        cpf: `${cpf.slice(0, 3)}${'*'.repeat(Math.max(0, cpf.length - 5))}${cpf.slice(-2)}`,
      });
    } catch (error) {
      return this.sendServerError(
        request,
        reply,
        error,
        'Erro ao buscar usuário logado',
      );
    }
  }

  public async destroy(request: IdParams, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const usuario = request.session.get('usuario');

      const destroyUserUsecase = DestroyUserFactory.factory(this.provider);
      const result = await destroyUserUsecase.execute(id);

      if (result.status !== 200) {
        return reply.code(result.status).send(result);
      }

      if (usuario?.id !== id) {
        return reply.send(result);
      }

      await request.session.destroy();

      return reply.send({ ...result, propriaConta: true });
    } catch (error) {
      return this.sendServerError(
        request,
        reply,
        error,
        'Erro ao excluir usuário',
      );
    }
  }
}
