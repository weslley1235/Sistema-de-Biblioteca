import { useState, type FormEvent } from 'react';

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
      const resposta = await fetch('/login', {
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
  const [senhaLoginVisivel, setSenhaLoginVisivel] = useState(false);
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
            <label htmlFor="tipoLogin">Tipo de usuário:</label>
            <select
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
            </select>

            {login.tipoUsu === 'administracao' ? (
              <div id="campoMatriculaLogin">
                <label htmlFor="matriculaLogin">Matrícula:</label>
                <input
                  type="text"
                  id="matriculaLogin"
                  maxLength={15}
                  value={login.matricula}
                  onChange={(event) => login.setMatricula(event.target.value)}
                  required
                />
              </div>
            ) : login.tipoUsu ? (
              <div id="campoCpfLogin">
                <label htmlFor="cpfLogin">CPF:</label>
                <input
                  type="text"
                  id="cpfLogin"
                  maxLength={11}
                  value={login.cpf}
                  onChange={(event) => login.setCpf(event.target.value)}
                  required
                />
              </div>
            ) : null}

            <label htmlFor="emailLogin">E-mail:</label>
            <input
              type="email"
              id="emailLogin"
              value={login.email}
              onChange={(event) => login.setEmail(event.target.value)}
              required
            />
            <label htmlFor="senhaLogin">Senha:</label>
            <div className="campo-senha">
              <input
                type={senhaLoginVisivel ? 'text' : 'password'}
                id="senhaLogin"
                autoComplete="current-password"
                value={login.password}
                onChange={(event) => login.setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="alternar-senha"
                aria-label={
                  senhaLoginVisivel ? 'Ocultar senha' : 'Mostrar senha'
                }
                aria-pressed={senhaLoginVisivel}
                onClick={() => setSenhaLoginVisivel((visivel) => !visivel)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {senhaLoginVisivel ? (
                    <>
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A11 11 0 0112 5c5 0 9 7 9 7a15 15 0 01-4 4.8" />
                      <path d="M6.6 6.6C4.3 8 3 12 3 12s4 7 9 7a10 10 0 003-.5" />
                    </>
                  ) : (
                    <>
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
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
            <label htmlFor="nome">Nome:</label>
            <input
              type="text"
              id="nome"
              value={dados.nome}
              onChange={(event) => alterarCampo('nome', event.target.value)}
              required
            />
            <label htmlFor="email">E-mail:</label>
            <input
              type="email"
              id="email"
              value={dados.email}
              onChange={(event) => alterarCampo('email', event.target.value)}
              required
            />
            <label htmlFor="senha">Senha:</label>
            <input
              type="password"
              id="senha"
              autoComplete="new-password"
              minLength={8}
              value={dados.password}
              onChange={(event) => alterarCampo('password', event.target.value)}
              required
            />
            <label htmlFor="cpf">CPF:</label>
            <input
              type="text"
              id="cpf"
              maxLength={11}
              value={dados.cpf}
              onChange={(event) => alterarCampo('cpf', event.target.value)}
              required
            />
            <label htmlFor="tel">Telefone:</label>
            <input
              type="text"
              id="tel"
              maxLength={11}
              value={dados.tel}
              onChange={(event) => alterarCampo('tel', event.target.value)}
              required
            />
            <label htmlFor="tipoUsu">Tipo de usuário:</label>
            <select
              id="tipoUsu"
              value={dados.tipoUsu}
              onChange={(event) => alterarCampo('tipoUsu', event.target.value)}
              required
            >
              <option value="">Selecione</option>
              <option value="Professor">Professor</option>
              <option value="Aluno">Aluno</option>
            </select>
            <label htmlFor="cep">CEP:</label>
            <input
              type="text"
              id="cep"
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
            <label htmlFor="state">Estado:</label>
            <input
              type="text"
              id="state"
              maxLength={2}
              value={dados.state}
              onChange={(event) => alterarCampo('state', event.target.value)}
              required
            />
            <label htmlFor="city">Cidade:</label>
            <input
              type="text"
              id="city"
              value={dados.city}
              onChange={(event) => alterarCampo('city', event.target.value)}
              required
            />
            <label htmlFor="street">Rua:</label>
            <input
              type="text"
              id="street"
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
