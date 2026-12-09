import { ADMIN } from '../../../shared/types/authentication.js';

export type LoanActor = { id: string; tipoUsu: string };

export type LoanListScope =
  | { type: 'all' }
  | { type: 'by-user'; userId: string };

export function resolveBorrowerId(
  actor: LoanActor,
  requestedUserId: string,
): string {
  return actor.tipoUsu === ADMIN ? requestedUserId : actor.id;
}

// Decide quais empréstimos o ator pode consultar
export function resolveLoanListScope(actor: LoanActor): LoanListScope {
  return actor.tipoUsu === ADMIN
    ? { type: 'all' }
    : { type: 'by-user', userId: actor.id };
}
