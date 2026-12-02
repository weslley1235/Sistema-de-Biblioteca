import { useState, type FormEvent } from 'react';
import { useLogin } from './login';

type DadosCadastro = {
  nome: string;
  email: string;
  password: string;
  cpf: string;
  tel: string;
  tipoUsu: string;
  matricula: string;
  cep: string;
  state: string;
  city: string;
  street: string;
};

const cadastroInicial: DadosCadastro = {
  nome: '',
  email: '',
  password: '',
  cpf: '',
  tel: '',
  tipoUsu: '',
  matricula: '',
  cep: '',
  state: '',
  city: '',
  street: '',
};

export function useUserRegister() {
  const login = useLogin();
  const [aba, setAba] = useState<'login' | 'cadastro'>('login');
  const [dados, setDados] = useState(cadastroInicial);
  const [mensagem, setMensagem] = useState('');

  function alterarCampo(campo: keyof DadosCadastro, valor: string) {
    setDados((atuais) => ({ ...atuais, [campo]: valor }));
  }

  async function preencherEndereco(cepInformado: string) {
    const cep = cepInformado.replace(/\D/g, '');
    if (cep.length !== 8) return;

    try {
      const resposta = await fetch(`/cep/${cep}`);
      const endereco: {
        message?: string;
        state?: string;
        city?: string;
        street?: string;
      } = await resposta.json();

      if (!resposta.ok) {
        setMensagem(endereco.message || 'Não foi possível consultar o CEP.');
        return;
      }

      setDados((atuais) => ({
        ...atuais,
        state: endereco.state || '',
        city: endereco.city || '',
        street: endereco.street || '',
      }));
      setMensagem('');
    } catch {
      setMensagem('Erro ao consultar o CEP.');
    }
  }

  async function cadastrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const usuario = {
      ...dados,
      email: dados.email.trim(),
      cpf: dados.cpf.replace(/\D/g, ''),
      tel: dados.tel.replace(/\D/g, ''),
      cep: dados.cep.replace(/\D/g, ''),
      state: dados.state.trim(),
      city: dados.city.trim(),
      street: dados.street.trim(),
      matricula: dados.matricula.trim(),
    };

    try {
      const resposta = await fetch('/create/user/regular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(usuario),
      });
      const resultado: { message?: string; matricula?: string } =
        await resposta.json();

      if (!resposta.ok) {
        setMensagem(resultado.message || 'Erro ao cadastrar usuário.');
        return;
      }

      setMensagem(
        resultado.matricula
          ? `${resultado.message} Matrícula: ${resultado.matricula}`
          : resultado.message || 'Usuário cadastrado com sucesso.',
      );
      setDados(cadastroInicial);
    } catch {
      setMensagem('Não foi possível conectar ao servidor.');
    }
  }

  return {
    login,
    ...login,
    aba,
    dados,
    mensagem,
    setAba,
    alterarCampo,
    preencherEndereco,
    cadastrar,
  };
}
