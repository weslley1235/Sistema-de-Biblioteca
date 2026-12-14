import { useState, type FormEvent } from 'react';
import { Input, PasswordInput, Select } from '../components';
import { apiFetch } from '../api';

type TipoUsuario = '' | 'Aluno' | 'Professor' | 'administracao';

export function useLogin() {
  const [tipoUsu, setTipoUsu] = useState<TipoUsuario>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cpf, setCpf] = useState('');
  const [matricula, setMatricula] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!tipoUsu) {
      setMensagem('Selecione o tipo de usuário.');
      return;
    }

    const identidade =
      tipoUsu === 'administracao'
        ? { matricula: matricula.trim() }
        : { cpf: cpf.replace(/\D/g, '') };

    try {
      const resposta = await apiFetch('/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, ...identidade }),
      });
      const resultado: { message?: string; tipoUsu?: string } =
        await resposta.json();
      setMensagem(resultado.message || 'Não foi possível entrar.');
      if (resposta.ok) {
        window.location.href =
          resultado.tipoUsu === 'administracao'
            ? '/index'
            : '/livros-disponiveis';
      }
    } catch {
      setMensagem('Não foi possível conectar ao servidor.');
    }
  }

  return {
    tipoUsu,
    email,
    password,
    cpf,
    matricula,
    mensagem,
    setTipoUsu,
    setEmail,
    setPassword,
    setCpf,
    setMatricula,
    entrar,
  };
}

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

function UserRegister() {
  const login = useLogin();
  const [aba, setAba] = useState<'login' | 'cadastro'>('login');
  const [dados, setDados] = useState(cadastroInicial);
  const [mensagem, setMensagem] = useState('');
  const [consultandoCep, setConsultandoCep] = useState(false);

  function alterarCampo(campo: keyof DadosCadastro, valor: string) {
    setDados((atuais) => ({ ...atuais, [campo]: valor }));
  }

  async function preencherEndereco(cepInformado: string) {
    const cep = cepInformado.replace(/\D/g, '');
    if (cep.length !== 8) return;

    setConsultandoCep(true);
    try {
      const resposta = await apiFetch(`/cep/${cep}`);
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
    } finally {
      setConsultandoCep(false);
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
      const resposta = await apiFetch('/create/user/regular', {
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
      window.location.href = '/livros-disponiveis';
    } catch {
      setMensagem('Não foi possível conectar ao servidor.');
    }
  }

  return (
    <div className="pagina-acesso">
      <div className="cartao-acesso">
        <div className="marca">
          <h2>Biblioteca</h2>
          <p>Sistema de gerenciamento</p>
        </div>

        <div className="abas-acesso">
          <button
            type="button"
            id="abaLogin"
            className={`aba ${aba === 'login' ? 'ativa' : ''}`}
            onClick={() => setAba('login')}
          >
            Login
          </button>

          <button
            type="button"
            id="abaCadastro"
            className={`aba ${aba === 'cadastro' ? 'ativa' : ''}`}
            onClick={() => setAba('cadastro')}
          >
            Cadastrar usuário
          </button>
        </div>

        <div
          id="painelLogin"
          className="painel-acesso"
          hidden={aba !== 'login'}
        >
          <h1>Bem-vindo de volta</h1>
          <form id="formLogin" onSubmit={login.entrar}>
            <Select
              label="Tipo de usuário:"
              id="tipoLogin"
              value={login.tipoUsu}
              onChange={(event) =>
                login.setTipoUsu(event.target.value as typeof login.tipoUsu)
              }
              required
            >
              <option value="">Selecione</option>
              <option value="Aluno">Aluno</option>
              <option value="Professor">Professor</option>
              <option value="administracao">Administração</option>
            </Select>

            {login.tipoUsu === 'administracao' ? (
              <div id="campoMatriculaLogin">
                <Input
                  label="Matrícula:"
                  type="text"
                  id="matriculaLogin"
                  name="matricula"
                  maxLength={15}
                  value={login.matricula}
                  onChange={(event) => login.setMatricula(event.target.value)}
                  required
                />
              </div>
            ) : login.tipoUsu ? (
              <div id="campoCpfLogin">
                <Input
                  label="CPF:"
                  type="text"
                  id="cpfLogin"
                  name="cpf"
                  maxLength={11}
                  value={login.cpf}
                  onChange={(event) => login.setCpf(event.target.value)}
                  required
                />
              </div>
            ) : null}

            <Input
              label="E-mail:"
              type="email"
              id="emailLogin"
              name="email"
              value={login.email}
              onChange={(event) => login.setEmail(event.target.value)}
              required
            />
            <PasswordInput
              label="Senha:"
              id="senhaLogin"
              name="password"
              autoComplete="current-password"
              value={login.password}
              onChange={(event) => login.setPassword(event.target.value)}
              required
            />
            <button type="submit">Entrar</button>
          </form>
          <p id="mensagemLogin" role="status">
            {login.mensagem}
          </p>
        </div>

        <div
          id="painelCadastro"
          className="painel-acesso"
          hidden={aba !== 'cadastro'}
        >
          <h1>Criar conta</h1>
          <form id="formulario" onSubmit={cadastrar}>
            <Input
              label="Nome:"
              type="text"
              id="nome"
              name="nome"
              value={dados.nome}
              onChange={(event) => alterarCampo('nome', event.target.value)}
              required
            />
            <Input
              label="E-mail:"
              type="email"
              id="email"
              name="email"
              value={dados.email}
              onChange={(event) => alterarCampo('email', event.target.value)}
              required
            />
            <Input
              label="Senha:"
              type="password"
              id="senha"
              name="password"
              autoComplete="new-password"
              minLength={8}
              value={dados.password}
              onChange={(event) => alterarCampo('password', event.target.value)}
              required
            />
            <Input
              label="CPF:"
              type="text"
              id="cpf"
              name="cpf"
              maxLength={11}
              value={dados.cpf}
              onChange={(event) => alterarCampo('cpf', event.target.value)}
              required
            />
            <Input
              label="Telefone:"
              type="text"
              id="tel"
              name="tel"
              maxLength={11}
              value={dados.tel}
              onChange={(event) => alterarCampo('tel', event.target.value)}
              required
            />
            <Select
              label="Tipo de usuário:"
              id="tipoUsu"
              value={dados.tipoUsu}
              onChange={(event) => alterarCampo('tipoUsu', event.target.value)}
              required
            >
              <option value="">Selecione</option>
              <option value="Professor">Professor</option>
              <option value="Aluno">Aluno</option>
            </Select>
            <Input
              label="CEP:"
              type="text"
              id="cep"
              name="cep"
              maxLength={8}
              value={dados.cep}
              onChange={(event) => {
                const cep = event.target.value;
                alterarCampo('cep', cep);
                if (cep.replace(/\D/g, '').length === 8) {
                  void preencherEndereco(cep);
                }
              }}
              required
            />
            <button
              type="button"
              onClick={() => void preencherEndereco(dados.cep)}
              disabled={consultandoCep || dados.cep.replace(/\D/g, '').length !== 8}
            >
              {consultandoCep ? 'Buscando endereço...' : 'Buscar endereço'}
            </button>
            <Input
              label="Estado:"
              type="text"
              id="state"
              name="state"
              maxLength={2}
              value={dados.state}
              onChange={(event) => alterarCampo('state', event.target.value)}
              required
            />
            <Input
              label="Cidade:"
              type="text"
              id="city"
              name="city"
              value={dados.city}
              onChange={(event) => alterarCampo('city', event.target.value)}
              required
            />
            <Input
              label="Rua:"
              type="text"
              id="street"
              name="street"
              value={dados.street}
              onChange={(event) => alterarCampo('street', event.target.value)}
              required
            />
            <button type="submit">Cadastrar usuário</button>
          </form>
          <p id="mensagem" role="status">
            {mensagem}
          </p>
        </div>
      </div>
    </div>
  );
}

export default UserRegister;
