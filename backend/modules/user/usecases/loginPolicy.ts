import { ADMIN } from '../../../shared/authentication.js';
import type { User } from '../entities/index.js';

type LoginIdentity = Pick<User, 'tipoUsu' | 'matricula' | 'cpf'>;

/** Confere o identificador adicional exigido para cada tipo de usuário. */
export function hasValidLoginIdentity(
  user: LoginIdentity,
  matricula?: string,
  cpf?: string,
): boolean {
  if (user.tipoUsu === ADMIN) {
    return Boolean(matricula) && user.matricula === matricula?.trim();
  }

  return Boolean(cpf) && user.cpf === cpf;
}
