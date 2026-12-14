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

function Login() {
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
        <Select
          label="Tipo de usuário:"
          id="tipoUsu"
          value={tipoUsu}
          onChange={(event) => setTipoUsu(event.target.value as typeof tipoUsu)}
          required
        >
          <option value="">Selecione</option>
          <option value="Aluno">Aluno</option>
          <option value="Professor">Professor</option>
          <option value="administracao">Administração</option>
        </Select>

        {tipoUsu === 'administracao' ? (
          <>
            <Input
              label="Matrícula:"
              id="matricula"
              name="matricula"
              value={matricula}
              onChange={(event) => setMatricula(event.target.value)}
              required
            />
          </>
        ) : tipoUsu ? (
          <>
            <Input
              label="CPF:"
              id="cpf"
              name="cpf"
              value={cpf}
              onChange={(event) => setCpf(event.target.value)}
              required
            />
          </>
        ) : null}

        <Input
          label="E-mail:"
          type="email"
          id="email"
          name="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <PasswordInput
          label="Senha:"
          id="senha"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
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
