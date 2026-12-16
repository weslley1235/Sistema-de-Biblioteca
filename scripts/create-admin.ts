import 'dotenv/config';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { getDatabaseProvider } from '../backend/shared/index.js';
import { RegisterUserFactory } from '../backend/modules/user/usecases/index.js';
import type { UserInput } from '../backend/modules/user/validator.js';

const rl = createInterface({ input: stdin, output: stdout });

async function main() {
  try {
    const data: UserInput = {
      nome: await rl.question('Nome completo: '),
      email: await rl.question('E-mail: '),
      cpf: await rl.question('CPF (11 dígitos): '),
      tel: await rl.question('Telefone (11 dígitos): '),
      tipoUsu: 'administracao',
      password: await rl.question('Senha (mínimo 8 caracteres): '),
      cep: await rl.question('CEP (8 dígitos): '),
      state: await rl.question('Estado (UF): '),
      city: await rl.question('Cidade: '),
      street: await rl.question('Rua: '),
    };


    const usecase = RegisterUserFactory.factory(getDatabaseProvider());
    const result = await usecase.execute(data);

    console.log('\nResultado:', result.message);

    if (result.status === 201) {
      console.log('Matrícula:', result.matricula);
    }

    process.exit(result.status === 201 ? 0 : 1);
  } catch (error) {
    console.error('Erro:', error);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();
