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

function Login() {
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const {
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
  } = useLogin();

  return (
    <>
      <h1>Login</h1>
      <form id="formulario" onSubmit={entrar}>
        <label htmlFor="tipoUsu">Tipo de usuário:</label>
        <select
          id="tipoUsu"
          value={tipoUsu}
          onChange={(event) => setTipoUsu(event.target.value as typeof tipoUsu)}
          required
        >
          <option value="">Selecione</option>
          <option value="Aluno">Aluno</option>
          <option value="Professor">Professor</option>
          <option value="administracao">Administração</option>
        </select>

        {tipoUsu === 'administracao' ? (
          <>
            <label htmlFor="matricula">Matrícula:</label>
            <input
              id="matricula"
              value={matricula}
              onChange={(event) => setMatricula(event.target.value)}
              required
            />
          </>
        ) : tipoUsu ? (
          <>
            <label htmlFor="cpf">CPF:</label>
            <input
              id="cpf"
              value={cpf}
              onChange={(event) => setCpf(event.target.value)}
              required
            />
          </>
        ) : null}

        <label htmlFor="email">E-mail:</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <label htmlFor="senha">Senha:</label>
        <div className="campo-senha">
          <input
            type={senhaVisivel ? 'text' : 'password'}
            id="senha"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button
            type="button"
            className="alternar-senha"
            aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={senhaVisivel}
            onClick={() => setSenhaVisivel((visivel) => !visivel)}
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
              {senhaVisivel ? (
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
        <button type="button" onClick={() => (window.location.href = '/')}>
          Voltar
        </button>
      </form>
      <p id="mensagem" role="status">
        {mensagem}
      </p>
    </>
  );
}

export default Login;
