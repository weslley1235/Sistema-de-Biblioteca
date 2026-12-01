import { RowDataPacket } from 'mysql2';
import mysqlDatabase from '../../../../database/mysql.js';
import { type DatabaseProvider } from '../../../shared/index.js';
import database from '../../../../database/db.js';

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
  constructor(private readonly provider: DatabaseProvider) {}

  public async execute(): Promise<ListedUser[]> {
    const sqlInstruction =
      'SELECT id, nome, email, tel, tipoUsu, cpf, cep, state, city, street FROM usuarios ORDER BY nome';

    if (this.provider === 'postgresql') {
      const result = await database.query<ListedUser>(sqlInstruction);

      return result.rows;
    }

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
