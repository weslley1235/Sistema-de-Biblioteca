import 'dotenv/config';

import type { IBookRepository } from '../modules/books/repositories/books.repository.interface.js';
import { MysqlBookRepository } from '../modules/books/repositories/book.repository.js';

import type { ILoanRepository } from '../modules/emprestimo/repositories/loan.repository.interface.js';
import { MysqlLoanRepository } from '../modules/emprestimo/repositories/mysql.loan.repository.js';

import type { IUserRepository } from '../modules/user/repositories/user.repository.interface.js';
import { MysqlUserRepository } from '../modules/user/repositories/mysql.user.repository.js';
import { DateFns } from './adapters/index.js';

export type DatabaseProvider = 'mysql';

export type Repositories = {
  user: IUserRepository;
  loan: ILoanRepository;
  book: IBookRepository;
};

export const databaseStrategy: Record<DatabaseProvider, () => Repositories> = {
  mysql: () => ({
    user: new MysqlUserRepository(),
    loan: new MysqlLoanRepository(new DateFns()),
    book: new MysqlBookRepository(),
  }),
};

export const createRepositories = (
  provider: DatabaseProvider,
): Repositories => {
  return databaseStrategy[provider]();
};

export const getDatabaseProvider = (): DatabaseProvider => {
  const provider = process.env.DATABASE_PROVIDER ?? 'mysql';

  if (provider !== 'mysql') {
    throw new Error(`DATABASE_PROVIDER inválido: ${provider}. Este projeto usa MySQL.`);
  }

  return provider;
};
