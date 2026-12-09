import { v4 as uuidv4 } from 'uuid';

import { ADMIN } from '../../../shared/types/authentication.js';
import {
  databaseStrategy,
  type DatabaseProvider,
} from '../../../shared/index.js';
import { User as UserEntity } from '../entities/index.js';
import type { UserResult } from './types.js';
import type { UserInput } from '../validator.js';
import { USER_NOT_FOUND, type IUserRepository } from '../repositories/index.js';

export class RegisterUserUsecase {
  constructor(private readonly userRepository: IUserRepository) {}

  public async execute(data: UserInput): Promise<UserResult> {
    try {
      const [byEmail, byCpf] = await Promise.all([
        this.userRepository.findByEmail(data.email),
        this.userRepository.findByCpf(data.cpf),
      ]);
      const lookupError = [byEmail, byCpf].find(
        (result) => result.isFail && result.error?.message !== USER_NOT_FOUND,
      );

      if (lookupError) {
        throw new Error(lookupError.error?.message ?? 'Erro ao validar usuário');
      }

      if (!byEmail.isFail || !byCpf.isFail) {
        return {
          status: 409,
          message: 'Esse email ou CPF já estão cadastrados',
        };
      }

      const generatePassword = await UserEntity.generatePassword(data.password);

      if (generatePassword.isFail) {
        return {
          message: generatePassword.error?.message as string,
          status: 402,
        };
      }

      const user = UserEntity.create({
        id: uuidv4(),
        nome: data.nome,
        email: data.email,
        cpf: data.cpf,
        tel: data.tel,
        tipoUsu: data.tipoUsu,
        cep: data.cep,
        state: data.state,
        city: data.city,
        street: data.street,
        password: generatePassword.success?.value as string,
        matricula:
          data.tipoUsu === ADMIN ? UserEntity.generateMatricula() : undefined,
      });

      if (user.isFail) {
        return {
          status: 400,
          message: user.error?.message as string,
        };
      }
      const saved = await this.userRepository.save(
        user.success?.value as UserEntity,
      );

      if (saved.isFail) {
        return {
          status: 402,
          message: saved.error?.message ?? 'Erro ao cadastrar usuário',
        };
      }

      const userPresenter = user.success?.value as UserEntity;

      return {
        status: 201,
        message: 'Usuário cadastrado com sucesso',
        user: {
          cep: userPresenter.cep,
          city: userPresenter.city,
          cpf: userPresenter.cpf,
          email: userPresenter.email,
          id: userPresenter.id,
          nome: userPresenter.nome,
          state: userPresenter.state,
          street: userPresenter.street,
          tel: userPresenter.tel,
          tipoUsu: userPresenter.tipoUsu,
        },
        matricula: userPresenter.getMatricula,
      };
    } catch (error) {
      return {
        status: 500,
        message:
          error instanceof Error ? error.message : 'Erro ao cadastrar usuário',
      };
    }
  }
}

export class RegisterUserFactory {
  public static factory(provider: DatabaseProvider) {
    return new RegisterUserUsecase(databaseStrategy[provider]().user);
  }
}
