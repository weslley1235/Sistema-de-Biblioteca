import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';

import mysqlDatabase from '../../../../database/mysql.js';
import type { BookProps } from '../entities/index.js';
import { Response } from '../../../shared/index.js';
import { Book } from '../entities/index.js';
import { IBookRepository } from './books.repository.interface.js';

export const BOOK_NOT_FOUND = 'Livro não encontrado';
export const BOOK_RECORD_NOT_FOUND = 'Registro não encontrado';

type BookRow = BookProps & RowDataPacket;

export class MysqlBookRepository implements IBookRepository {
  private readonly BOOK_COLUMNS = 'id, title, autor, ano';

  private async query<T extends RowDataPacket = RowDataPacket>(
    errorMessage: string,
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    try {
      const [rows] = await mysqlDatabase.query<T[]>(sql, params);
      return rows;
    } catch (error) {
      throw new Error(errorMessage, { cause: error });
    }
  }

  private async changeOne(
    errorMessage: string,
    sql: string,
    params: unknown[],
  ): Promise<Response<void>> {
    try {
      const [result] = await mysqlDatabase.query<ResultSetHeader>(sql, params);
      if (result.affectedRows === 0) {
        const [existing] = await mysqlDatabase.query<RowDataPacket[]>(
          'SELECT id FROM livros WHERE id = ?',
          [params[params.length - 1]],
        );
        if (existing.length > 0) return { isFail: false };
        return { isFail: true, error: { message: BOOK_NOT_FOUND } };
      }
      return { isFail: false };
    } catch (error: any) {
      return { isFail: true, error: { message: error.message ?? errorMessage } };
    }
  }

  private async listByStatus(active: boolean, errorMessage: string): Promise<Response<Array<Book>>> {
    try {
      const rows = await this.query<BookRow>(
        errorMessage,
        `SELECT ${this.BOOK_COLUMNS} FROM livros WHERE ativo = ? ORDER BY title`,
        [active],
      );
      const books = rows.map((row) => new Book(row)).filter((book) => !book.validate().isFail);
      return { isFail: false, success: { value: books } };
    } catch (error: any) {
      return { isFail: true, error: { message: error.message ?? errorMessage } };
    }
  }

  public async list(): Promise<Response<Array<Book>>> {
    return this.listByStatus(true, 'Erro ao listar livros');
  }

  public async listInactive(): Promise<Response<Array<Book>>> {
    return this.listByStatus(false, 'Erro ao listar livros inativos');
  }

  public async save(book: Book): Promise<Response<void>> {
    try {
      await this.query('Erro ao salvar livro',
        'INSERT INTO livros (id, title, autor, ano) VALUES (?, ?, ?, ?)',
        [book.id, book.title, book.autor, book.ano]);
      return { isFail: false };
    } catch (error: any) {
      return { isFail: true, error: { message: error.message ?? 'Houve um erro ao salvar o livro' } };
    }
  }

  public async saveMany(books: Array<Book>): Promise<Response<void>> {
    try {
      if (books.length > 0) {
        await mysqlDatabase.query(
          'INSERT INTO livros (id, title, autor, ano) VALUES ?',
          [books.map((book) => [book.id, book.title, book.autor, book.ano])],
        );
      }
      return { isFail: false };
    } catch (error: any) {
      return { isFail: true, error: { message: error.message ?? 'Houve um erro ao salvar os livros' } };
    }
  }

  public async findById(id: string): Promise<Response<Book>> {
    try {
      const rows = await this.query<BookRow>(
        'Erro ao buscar livro por id',
        `SELECT ${this.BOOK_COLUMNS} FROM livros WHERE id = ?`, [id]);
      return this.restoreBook(rows[0]);
    } catch (error: any) {
      return { isFail: true, error: { message: error.message ?? 'Houve um erro ao encontrar o livro' } };
    }
  }

  public async findByTitle(title: string): Promise<Response<Book>> {
    try {
      const rows = await this.query<BookRow>(
        'Erro ao buscar livro por título',
        `SELECT ${this.BOOK_COLUMNS} FROM livros WHERE LOWER(title) = LOWER(?) LIMIT 1`, [title]);
      return this.restoreBook(rows[0]);
    } catch (error: any) {
      return { isFail: true, error: { message: error.message ?? 'Houve um erro ao encontrar o livro pelo título' } };
    }
  }

  private restoreBook(row: BookRow | undefined): Response<Book> {
    if (!row) return { isFail: true, error: { message: BOOK_RECORD_NOT_FOUND } };
    const book = new Book(row);
    const validation = book.validate();
    if (validation.isFail) return { isFail: true, error: validation.error };
    return { isFail: false, success: { value: book } };
  }

  public async update(book: Book): Promise<Response<void>> {
    return this.changeOne('Erro ao atualizar livro',
      `UPDATE livros SET title = COALESCE(?, title), autor = COALESCE(?, autor), ano = COALESCE(?, ano) WHERE id = ?`,
      [book.title, book.autor, book.ano, book.id]);
  }

  public async disable(id: string): Promise<Response<void>> {
    return this.changeOne('Erro ao inativar livro',
      'UPDATE livros SET ativo = FALSE WHERE id = ?', [id]);
  }

  public async reactivate(id: string): Promise<Response<void>> {
    return this.changeOne('Erro ao reativar livro',
      'UPDATE livros SET ativo = TRUE WHERE id = ? AND ativo = FALSE', [id]);
  }

  public async destroy(id: string): Promise<Response<void>> {
    try {
      await mysqlDatabase.query('DELETE FROM emprestimos WHERE livro_id = ?', [id]);
      return await this.changeOne('Erro ao excluir livro', 'DELETE FROM livros WHERE id = ?', [id]);
    } catch (error: any) {
      return { isFail: true, error: { message: error.message ?? 'Erro ao excluir livro' } };
    }
  }
}
