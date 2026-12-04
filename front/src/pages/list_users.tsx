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

type EnderecoNovo = Pick<Usuario, 'cep' | 'state' | 'city' | 'street'>;

const enderecoNovoVazio: EnderecoNovo = {
  cep: '',
  state: '',
  city: '',
  street: '',
};

export function useListUsers() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuarioEditando, setUsuarioEditando] = useState<string | null>(null);
  const [edicao, setEdicao] = useState(edicaoVazia);
  const [matriculaGerada, setMatriculaGerada] = useState<string | null>(null);
  const [enderecoNovo, setEnderecoNovo] = useState(enderecoNovoVazio);
  const [consultandoCep, setConsultandoCep] = useState(false);
  const [mensagemCep, setMensagemCep] = useState('');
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
    let cancelado = false;

    fetch('/user')
      .then(async (resposta) => {
        if (!resposta.ok) throw new Error();
        const dados: Usuario[] = await resposta.json();
        if (!cancelado) setUsuarios(Array.isArray(dados) ? dados : []);
      })
      .catch(() => {
        if (!cancelado) window.alert('Erro ao carregar usuários.');
      });

    return () => {
      cancelado = true;
    };
  }, []);

  function alterarEnderecoNovo(campo: keyof EnderecoNovo, valor: string) {
    setEnderecoNovo((atual) => ({ ...atual, [campo]: valor }));
  }

  async function preencherEnderecoNovo(cepInformado: string) {
    const cep = cepInformado.replace(/\D/g, '');
    if (cep.length !== 8) return;

    setConsultandoCep(true);
    setMensagemCep('');
    try {
      const resposta = await fetch(`/cep/${cep}`);
      const endereco: {
        message?: string;
        state?: string;
        city?: string;
        street?: string;
      } = await resposta.json();

      if (!resposta.ok) {
        setMensagemCep(endereco.message || 'Não foi possível consultar o CEP.');
        return;
      }

      setEnderecoNovo((atual) => ({
        ...atual,
        state: endereco.state || '',
        city: endereco.city || '',
        street: endereco.street || '',
      }));
    } catch {
      setMensagemCep('Erro ao consultar o CEP.');
    } finally {
      setConsultandoCep(false);
    }
  }

  async function cadastrarUsuario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMatriculaGerada(null);
    const form = event.currentTarget;
    const formulario = Object.fromEntries(new FormData(form));
    const dados = {
      ...formulario,
      cpf: String(formulario.cpf || '').replace(/\D/g, ''),
      tel: String(formulario.tel || '').replace(/\D/g, ''),
      cep: String(formulario.cep || '').replace(/\D/g, ''),
    };
    const tipoUsu = String(formulario.tipoUsu || '');
    const rota =
      tipoUsu === 'administração'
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

      if (resultado.matricula) {
        setMatriculaGerada(resultado.matricula);
      } else {
        window.alert(resultado.message || 'Usuário cadastrado com sucesso.');
      }
      form.reset();
      setEnderecoNovo(enderecoNovoVazio);
      setMensagemCep('');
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
    matriculaGerada,
    enderecoNovo,
    consultandoCep,
    mensagemCep,
    usuarioEditando,
    edicao,
    formEditarRef,
    cadastrarUsuario,
    alterarEnderecoNovo,
    preencherEnderecoNovo,
    iniciarEdicao,
    alterarEdicao,
    salvarEdicao,
    cancelarEdicao,
    excluirUsuario,
  };
}

function ListUsers() {
  const {
    usuarios,
    matriculaGerada,
    enderecoNovo,
    consultandoCep,
    mensagemCep,
    usuarioEditando,
    edicao,
    formEditarRef,
    cadastrarUsuario,
    alterarEnderecoNovo,
    preencherEnderecoNovo,
    iniciarEdicao,
    alterarEdicao,
    salvarEdicao,
    cancelarEdicao,
    excluirUsuario,
  } = useListUsers();

  return (
    <>
      <h1>Cadastrar novo usuário</h1>
      <form id="formNovo" onSubmit={cadastrarUsuario}>
        <h2>Novo usuário</h2>
        <label htmlFor="nomeNovo">Nome:</label>
        <input id="nomeNovo" name="nome" required />
        <label htmlFor="emailNovo">E-mail:</label>
        <input id="emailNovo" name="email" type="email" required />
        <label htmlFor="senhaNova">Senha:</label>
        <input
          id="senhaNova"
          name="password"
          type="password"
          minLength={8}
          required
        />
        <label htmlFor="cpfNovo">CPF:</label>
        <input id="cpfNovo" name="cpf" maxLength={11} required />
        <label htmlFor="telNovo">Telefone:</label>
        <input id="telNovo" name="tel" maxLength={11} required />
        <label htmlFor="tipoNovo">Tipo:</label>
        <select id="tipoNovo" name="tipoUsu" required defaultValue="">
          <option value="">Selecione</option>
          <option value="Aluno">Aluno</option>
          <option value="Professor">Professor</option>
          <option value="administração">Administração</option>
        </select>
        <label htmlFor="cepNovo">CEP:</label>
        <input
          id="cepNovo"
          name="cep"
          type="text"
          inputMode="numeric"
          maxLength={9}
          value={enderecoNovo.cep}
          onChange={(event) => {
            const cep = event.target.value.replace(/\D/g, '').slice(0, 8);
            alterarEnderecoNovo('cep', cep);
            if (cep.length === 8) {
              void preencherEnderecoNovo(cep);
            }
          }}
          required
        />
        <button
          type="button"
          onClick={() => void preencherEnderecoNovo(enderecoNovo.cep)}
          disabled={
            consultandoCep || enderecoNovo.cep.replace(/\D/g, '').length !== 8
          }
        >
          {consultandoCep ? 'Buscando endereço...' : 'Buscar endereço'}
        </button>
        {mensagemCep && <p role="status">{mensagemCep}</p>}
        <label htmlFor="stateNovo">Estado:</label>
        <input
          id="stateNovo"
          name="state"
          maxLength={2}
          value={enderecoNovo.state}
          onChange={(event) =>
            alterarEnderecoNovo('state', event.target.value)
          }
          required
        />
        <label htmlFor="cityNovo">Cidade:</label>
        <input
          id="cityNovo"
          name="city"
          value={enderecoNovo.city}
          onChange={(event) =>
            alterarEnderecoNovo('city', event.target.value)
          }
          required
        />
        <label htmlFor="streetNovo">Rua:</label>
        <input
          id="streetNovo"
          name="street"
          value={enderecoNovo.street}
          onChange={(event) =>
            alterarEnderecoNovo('street', event.target.value)
          }
          required
        />
        <button type="submit">Cadastrar</button>
      </form>
      {matriculaGerada && (
        <section role="status" aria-live="polite">
          <h2>Aqui está sua matrícula</h2>
          <label htmlFor="matriculaGerada">Matrícula do administrador:</label>
          <input id="matriculaGerada" value={matriculaGerada} readOnly />
        </section>
      )}

      <form
        id="formEditar"
        ref={formEditarRef}
        onSubmit={salvarEdicao}
        hidden={!usuarioEditando}
      >
        <h2>Editar usuário</h2>
        <label htmlFor="nomeEdit">Nome:</label>
        <input
          id="nomeEdit"
          value={edicao.nome}
          onChange={(event) => alterarEdicao('nome', event.target.value)}
          required
        />
        <label htmlFor="emailEdit">E-mail:</label>
        <input
          id="emailEdit"
          type="email"
          value={edicao.email}
          onChange={(event) => alterarEdicao('email', event.target.value)}
          required
        />
        <label htmlFor="telEdit">Telefone:</label>
        <input
          id="telEdit"
          value={edicao.tel}
          onChange={(event) => alterarEdicao('tel', event.target.value)}
          required
        />
        <label htmlFor="cpfEdit">CPF (opcional):</label>
        <input
          id="cpfEdit"
          value={edicao.cpf}
          onChange={(event) => alterarEdicao('cpf', event.target.value)}
        />
        <label htmlFor="cepEdit">CEP:</label>
        <input
          id="cepEdit"
          value={edicao.cep}
          onChange={(event) => alterarEdicao('cep', event.target.value)}
          required
        />
        <label htmlFor="stateEdit">Estado:</label>
        <input
          id="stateEdit"
          value={edicao.state}
          onChange={(event) => alterarEdicao('state', event.target.value)}
          required
        />
        <label htmlFor="cityEdit">Cidade:</label>
        <input
          id="cityEdit"
          value={edicao.city}
          onChange={(event) => alterarEdicao('city', event.target.value)}
          required
        />
        <label htmlFor="streetEdit">Rua:</label>
        <input
          id="streetEdit"
          value={edicao.street}
          onChange={(event) => alterarEdicao('street', event.target.value)}
          required
        />
        <button type="submit">Salvar alteração</button>
        <button type="button" onClick={cancelarEdicao}>
          Cancelar
        </button>
      </form>

      <div id="listaUsuarios">
        {usuarios.map((usuario) => (
          <div key={usuario.id}>
            <h3>{usuario.nome}</h3>
            <p>E-mail: {usuario.email}</p>
            <p>Telefone: {usuario.tel}</p>
            <p>CPF: {usuario.cpf}</p>
            <p>Tipo: {usuario.tipoUsu}</p>
            <button type="button" onClick={() => iniciarEdicao(usuario)}>
              Editar
            </button>
            <button type="button" onClick={() => excluirUsuario(usuario.id)}>
              Excluir
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        style={{ display: 'block', marginTop: '25px' }}
        onClick={() => (window.location.href = '/index')}
      >
        Voltar
      </button>
    </>
  );
}

export default ListUsers;
