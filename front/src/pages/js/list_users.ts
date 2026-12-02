import { useEffect, useRef, useState, type FormEvent } from 'react';

interface Usuario {
  id: string;
  nome: string;
  email: string;
  tel: string;
  cpf: string;
  tipoUsu: string;
  cep: string;
  state: string;
  city: string;
  street: string;
}

type DadosEdicao = Pick<
  Usuario,
  'nome' | 'email' | 'tel' | 'cpf' | 'cep' | 'state' | 'city' | 'street'
>;

const edicaoVazia: DadosEdicao = {
  nome: '',
  email: '',
  tel: '',
  cpf: '',
  cep: '',
  state: '',
  city: '',
  street: '',
};

export function useListUsers() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuarioEditando, setUsuarioEditando] = useState<string | null>(null);
  const [edicao, setEdicao] = useState(edicaoVazia);
  const formEditarRef = useRef<HTMLFormElement>(null);

  async function carregarUsuarios() {
    try {
      const resposta = await fetch('/user');
      if (!resposta.ok) throw new Error();
      const dados: Usuario[] = await resposta.json();
      setUsuarios(Array.isArray(dados) ? dados : []);
    } catch {
      window.alert('Erro ao carregar usuários.');
    }
  }

  useEffect(() => {
    void carregarUsuarios();
  }, []);

  async function cadastrarUsuario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const dados = Object.fromEntries(new FormData(form));
    const tipoUsu = String(dados.tipoUsu || '');
    const rota =
      tipoUsu === 'administracao'
        ? '/create/user/admin'
        : '/create/user/regular';

    try {
      const resposta = await fetch(rota, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });
      const resultado: { message?: string; matricula?: string } =
        await resposta.json();

      if (!resposta.ok) {
        window.alert(resultado.message || 'Erro ao cadastrar usuário.');
        return;
      }

      window.alert(
        resultado.matricula
          ? `Usuário criado. Matrícula: ${resultado.matricula}\nAnote e entregue à pessoa: ela não será mostrada de novo.`
          : resultado.message || 'Usuário cadastrado com sucesso.',
      );
      form.reset();
      await carregarUsuarios();
    } catch {
      window.alert('Não foi possível conectar ao servidor.');
    }
  }

  function iniciarEdicao(usuario: Usuario) {
    setUsuarioEditando(usuario.id);
    setEdicao({
      nome: usuario.nome,
      email: usuario.email,
      tel: usuario.tel,
      cpf: '',
      cep: usuario.cep || '',
      state: usuario.state || '',
      city: usuario.city || '',
      street: usuario.street || '',
    });
    requestAnimationFrame(() =>
      formEditarRef.current?.scrollIntoView({ behavior: 'smooth' }),
    );
  }

  function alterarEdicao(campo: keyof DadosEdicao, valor: string) {
    setEdicao((atual) => ({ ...atual, [campo]: valor }));
  }

  async function salvarEdicao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!usuarioEditando) return;

    const dados = {
      ...edicao,
      tel: edicao.tel.replace(/\D/g, ''),
      cep: edicao.cep.replace(/\D/g, ''),
      ...(edicao.cpf.trim() && { cpf: edicao.cpf.replace(/\D/g, '') }),
    };

    try {
      const resposta = await fetch(`/user/${usuarioEditando}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });
      const resultado: { message?: string } = await resposta.json();

      if (!resposta.ok) {
        window.alert(resultado.message || 'Erro ao atualizar usuário.');
        return;
      }

      window.alert(resultado.message || 'Usuário atualizado com sucesso.');
      cancelarEdicao();
      await carregarUsuarios();
    } catch {
      window.alert('Não foi possível conectar ao servidor.');
    }
  }

  function cancelarEdicao() {
    setUsuarioEditando(null);
    setEdicao(edicaoVazia);
  }

  async function excluirUsuario(id: string) {
    if (!window.confirm('Deseja realmente excluir este usuário?')) return;

    try {
      const resposta = await fetch(`/user/${id}`, { method: 'DELETE' });
      const resultado: { message?: string; propriaConta?: boolean } =
        await resposta.json();
      if (!resposta.ok) {
        window.alert(resultado.message || 'Erro ao excluir usuário.');
        return;
      }
      if (resultado.propriaConta) {
        window.location.href = '/';
        return;
      }
      window.alert(resultado.message || 'Usuário excluído com sucesso.');
      await carregarUsuarios();
    } catch {
      window.alert('Não foi possível conectar ao servidor.');
    }
  }

  return {
    usuarios,
    usuarioEditando,
    edicao,
    formEditarRef,
    cadastrarUsuario,
    iniciarEdicao,
    alterarEdicao,
    salvarEdicao,
    cancelarEdicao,
    excluirUsuario,
  };
}
