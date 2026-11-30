import {databaseStrategy,type DatabaseProvider} from '../../../shared/index.js';
import { resolveLoanListScope, type LoanActor } from './loanPolicy.js';
import { loanFailure } from './types.js';
import type { ILoanRepository, LoanListItem } from '../repositories/index.js';
import type { LoanResponse } from './types.js';

export class ListLoansUsecase {
  constructor(private readonly loanRepository: ILoanRepository) {}

  public async execute(actor: LoanActor): Promise<LoanResponse<Array<LoanListItem>>> {
    const scope = resolveLoanListScope(actor);
    const result = scope.type === 'all'
      ? await this.loanRepository.list()
      : await this.loanRepository.listByUser(scope.userId);

    if (result.isFail || !result.success) {
      return loanFailure(
        500,
        result.error?.message ?? 'Erro ao listar empréstimos',
      );
    }

    return { isFail: false, success: result.success };
  }
}

export class ListActiveBookIdsUsecase {
  constructor(private readonly loanRepository: ILoanRepository) {}

  public async execute(): Promise<LoanResponse<Array<string>>> {
    const result = await this.loanRepository.listActiveBookIds();

    if (result.isFail || !result.success) {
      return loanFailure(
        500,
        result.error?.message ?? 'Erro ao listar livros emprestados',
      );
    }

    return { isFail: false, success: result.success };
  }
}

export class ListLoansFactory {
  public static factory(provider: DatabaseProvider) {
    return new ListLoansUsecase(databaseStrategy[provider]().loan);
  }
}

export class ListActiveBookIdsFactory {
  public static factory(provider: DatabaseProvider) {
    return new ListActiveBookIdsUsecase(databaseStrategy[provider]().loan);
  }
}
