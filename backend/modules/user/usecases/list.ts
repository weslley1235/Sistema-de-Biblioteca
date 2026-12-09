import { RowDataPacket } from 'mysql2';
import mysqlDatabase from '../../../../database/mysql.js';
import { type DatabaseProvider } from '../../../shared/index.js';

export type ListedUser = {
  id: string;
  nome: string;
  email: string;
  tel: string;
  tipoUsu: string;
  cpf: string;
  cep: string;
  state: string;
  city: string;
  street: string;
};

export class ListUsersUsecase {
  constructor(_provider: DatabaseProvider) {}

  public async execute(): Promise<ListedUser[]> {
    const sqlInstruction =
      'SELECT id, nome, email, tel, tipoUsu, cpf, cep, state, city, street FROM usuarios ORDER BY nome';

    const [result] =
      await mysqlDatabase.query<Array<ListedUser & RowDataPacket>>(
        sqlInstruction,
      );

    return result;
  }
}

export class ListUsersFactory {
  public static factory(provider: DatabaseProvider) {
    return new ListUsersUsecase(provider);
  }
}
