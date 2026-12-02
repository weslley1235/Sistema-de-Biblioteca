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
