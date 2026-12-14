import { useEffect, useState, type FormEvent } from 'react';
import { Input } from '../components';
import { apiFetch } from '../api';

interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

interface Emprestimo {
  livroId: string;
  devolvido: boolean;
}

type DadosLivro = Pick<Livro, 'title' | 'autor'> & { ano: string };

const formularioVazio: DadosLivro = { title: '', autor: '', ano: '' };

export function useHome() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [emprestimos, setEmprestimos] = useState<Emprestimo[]>([]);
  const [dados, setDados] = useState(formularioVazio);
  const [livroEditando, setLivroEditando] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [nomeUsuario, setNomeUsuario] = useState('Usuário');
  const [agora, setAgora] = useState(new Date());

  async function carregarLivros() {
    try {
      const [respostaLivros, respostaEmprestimos] = await Promise.all([
        apiFetch('/livro'),
        apiFetch('/emprestimo'),
      ]);

      if (!respostaLivros.ok) throw new Error('Erro ao carregar os livros.');

      const listaLivros: Livro[] = await respostaLivros.json();
      const listaEmprestimos: Emprestimo[] = respostaEmprestimos.ok
        ? await respostaEmprestimos.json()
        : [];

      setLivros(Array.isArray(listaLivros) ? listaLivros : []);
      setEmprestimos(
        Array.isArray(listaEmprestimos) ? listaEmprestimos : [],
      );
    } catch {
      setMensagem('Não foi possível carregar os livros.');
    }
  }

  useEffect(() => {
    let cancelado = false;

    Promise.all([apiFetch('/livro'), apiFetch('/emprestimo')])
      .then(async ([respostaLivros, respostaEmprestimos]) => {
        if (!respostaLivros.ok) throw new Error();

        const listaLivros: Livro[] = await respostaLivros.json();
        const listaEmprestimos: Emprestimo[] = respostaEmprestimos.ok
          ? await respostaEmprestimos.json()
          : [];

        if (!cancelado) {
          setLivros(Array.isArray(listaLivros) ? listaLivros : []);
          setEmprestimos(
            Array.isArray(listaEmprestimos) ? listaEmprestimos : [],
          );
        }
      })
      .catch(() => {
        if (!cancelado) setMensagem('Não foi possível carregar os livros.');
      });

    apiFetch('/user/me')
      .then(async (resposta) => {
        if (!resposta.ok) return null;
        return (await resposta.json()) as { nome?: string };
      })
      .then((usuario) => {
        if (!cancelado && usuario) setNomeUsuario(usuario.nome || 'Usuário');
      })
      .catch(() => {
        if (!cancelado) setNomeUsuario('Usuário');
      });

    const intervalo = window.setInterval(() => setAgora(new Date()), 1000);

    return () => {
      cancelado = true;
      window.clearInterval(intervalo);
    };
  }, []);

  function alterarCampo(campo: keyof DadosLivro, valor: string) {
    setDados((atuais) => ({ ...atuais, [campo]: valor }));
  }

  function editarLivro(livro: Livro) {
    setDados({ title: livro.title, autor: livro.autor, ano: String(livro.ano) });
    setLivroEditando(livro.id);
    setMensagem('Edite os dados do livro e clique em salvar.');
  }

  async function salvarLivro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    try {
      const resposta = await apiFetch(
        livroEditando ? `/livro/${livroEditando}` : '/livro',
        {
          method: livroEditando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...dados, ano: Number(dados.ano) }),
        },
      );
      const resultado: { mensagem?: string } = await resposta.json();
      setMensagem(resultado.mensagem || 'Não foi possível salvar o livro.');

      if (!resposta.ok) return;

      setDados(formularioVazio);
      setLivroEditando(null);
      await carregarLivros();
    } catch {
      setMensagem('Erro ao salvar o livro.');
    }
  }

  async function excluirLivro(id: string) {
    try {
      const resposta = await apiFetch(`/livro/${id}`, { method: 'DELETE' });
      const resultado: { mensagem?: string } = await resposta.json();
      setMensagem(resultado.mensagem || 'Não foi possível excluir o livro.');
      if (resposta.ok) await carregarLivros();
    } catch {
      setMensagem('Erro ao excluir o livro.');
    }
  }

  const dataAtual = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(agora);
  const horaAtual = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(agora);

  return {
    livros,
    emprestimos,
    dados,
    livroEditando,
    mensagem,
    nomeUsuario,
    dataAtual,
    horaAtual,
    alterarCampo,
    editarLivro,
    salvarLivro,
    excluirLivro,
  };
}


function Home() {
  const {
    livros,
    emprestimos,
    dados,
    livroEditando,
    mensagem,
    nomeUsuario,
    dataAtual,
    horaAtual,
    alterarCampo,
    editarLivro,
    salvarLivro,
    excluirLivro,
  } = useHome();

  return (
    <div className="pagina-inicial">
      <header className="cabecalho">
        <nav className="menu">
          <div className="menu-item">
            <button type="button" className="menu-botao">
              Livros ▾
            </button>
            <div className="submenu">
              <a href="/livros-disponiveis">Livros disponíveis</a>
              <a href="/livros-emprestados">Livros Emprestados</a>
              <a href="/livros-inativos">Livros Inativos</a>
            </div>
          </div>

          <div className="menu-item">
            <button type="button" className="menu-botao">
              Usuários ▾
            </button>
            <div className="submenu">
              <a href="/usuarios">Cadastrar usuário</a>
            </div>
          </div>

          <div className="menu-item">
            <a className="menu-botao sair" href="/logout">Sair</a>
          </div>
        </nav>

        <div className="relogio">
          <p id="dataAtual">{dataAtual}</p>
          <strong id="horaAtual">{horaAtual}</strong>
        </div>

        <div className="usuario-logado">
          <p>
            Bem-vindo(a), <strong id="nomeUsuario">{nomeUsuario}</strong>
          </p>
          <span className="status-usuario">● Online</span>
        </div>
      </header>

      <main>
        <section className="cadastro area-cadastro">
          <h2>Cadastrar Livro</h2>
          <form
            id="formLivro"
            className="formulario-livro"
            onSubmit={salvarLivro}
          >
            <Input
              label="Título do livro"
              type="text"
              id="title"
              name="title"
              value={dados.title}
              onChange={(event) => alterarCampo('title', event.target.value)}
              required
            />
            <Input
              label="Autor"
              type="text"
              id="autor"
              name="autor"
              value={dados.autor}
              onChange={(event) => alterarCampo('autor', event.target.value)}
              required
            />
            <Input
              label="Ano"
              type="number"
              id="ano"
              name="ano"
              value={dados.ano}
              onChange={(event) => alterarCampo('ano', event.target.value)}
              required
            />
            <button type="submit" className="botao-cadastrar">
              {livroEditando ? 'Salvar alteração' : 'Cadastrar Livro'}
            </button>
          </form>
          <p id="mensagem">{mensagem}</p>
        </section>

        <section className="livros area-livros">
          <h2>Livros cadastrados</h2>
          <div id="listaLivros">
            {livros.map((livro) => {
              const emprestado = emprestimos.some(
                (item) => item.livroId === livro.id && !item.devolvido,
              );

              return (
                <div className="livro" key={livro.id}>
                  <div className="titulo-livro">
                    <h3>{livro.title}</h3>
                    <span
                      className={`status-livro ${emprestado ? 'emprestado' : 'disponivel'}`}
                    >
                      <span className="bolinha" />
                      {emprestado ? 'Emprestado' : 'Disponível'}
                    </span>
                  </div>
                  <p><strong>Autor:</strong> {livro.autor}</p>
                  <p><strong>Ano:</strong> {livro.ano}</p>
                  <div className="botoes">
                    <button
                      type="button"
                      className="btn-atualizar"
                      onClick={() => editarLivro(livro)}
                    >
                      Atualizar
                    </button>
                    <button
                      type="button"
                      className="btn-excluir"
                      onClick={() => excluirLivro(livro.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
