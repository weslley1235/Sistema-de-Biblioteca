import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../api';

interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

interface DadosLivrosDisponiveis {
  livros: Livro[];
  livrosEmprestados: string[];
  isAdmin: boolean;
  mensagem: string;
}

export function useBooksAvailable() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [livrosEmprestados, setLivrosEmprestados] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(true);

  const buscarDadosLivros = useCallback(async (): Promise<DadosLivrosDisponiveis> => {
    const respostaLivros = await apiFetch('/livro');
    if (!respostaLivros.ok) {
      throw new Error(
        respostaLivros.status === 401
          ? 'Sua sessão expirou. Entre novamente para ver os livros.'
          : 'Erro ao carregar livros disponíveis.',
      );
    }

    const dadosLivros: Livro[] = await respostaLivros.json();
    const [resultadoEmprestimos, resultadoUsuario] = await Promise.allSettled([
      apiFetch('/emprestimo/livros-ativos'),
      apiFetch('/user/me'),
    ]);

    let livrosEmprestados: string[] = [];
    let mensagem = '';
    if (
      resultadoEmprestimos.status === 'fulfilled' &&
      resultadoEmprestimos.value.ok
    ) {
      const dadosEmprestimos: string[] = await resultadoEmprestimos.value.json();
      livrosEmprestados = Array.isArray(dadosEmprestimos)
        ? dadosEmprestimos
        : [];
    } else {
      mensagem = 'Não foi possível verificar quais livros já estão emprestados.';
    }

    let isAdmin = false;
    if (
      resultadoUsuario.status === 'fulfilled' &&
      resultadoUsuario.value.ok
    ) {
      const usuario: { tipoUsu?: string } = await resultadoUsuario.value.json();
      isAdmin = usuario.tipoUsu === 'administracao';
    }

    return {
      livros: Array.isArray(dadosLivros) ? dadosLivros : [],
      livrosEmprestados,
      isAdmin,
      mensagem,
    };
  }, []);

  const aplicarDados = useCallback((dados: DadosLivrosDisponiveis) => {
    setLivros(dados.livros);
    setLivrosEmprestados(dados.livrosEmprestados);
    setIsAdmin(dados.isAdmin);
    setMensagem(dados.mensagem);
  }, []);

  const carregarLivros = useCallback(async () => {
    setCarregando(true);
    try {
      aplicarDados(await buscarDadosLivros());
    } catch (erro) {
      setMensagem(
        erro instanceof Error
          ? erro.message
          : 'Erro ao carregar livros disponíveis.',
      );
    } finally {
      setCarregando(false);
    }
  }, [aplicarDados, buscarDadosLivros]);

  useEffect(() => {
    let cancelado = false;
    buscarDadosLivros()
      .then((dados) => {
        if (!cancelado) aplicarDados(dados);
      })
      .catch((erro: unknown) => {
        if (!cancelado) {
          setMensagem(
            erro instanceof Error
              ? erro.message
              : 'Erro ao carregar livros disponíveis.',
          );
        }
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [aplicarDados, buscarDadosLivros]);

  async function excluirLivro(id: string) {
    if (!window.confirm('Deseja realmente excluir este livro?')) return;

    try {
      const resposta = await apiFetch(`/livro/${id}`, { method: 'DELETE' });
      const resultado: { mensagem?: string; message?: string } =
        await resposta.json();
      window.alert(resultado.mensagem || resultado.message);
      if (resposta.ok) await carregarLivros();
    } catch {
      window.alert('Não foi possível excluir o livro.');
    }
  }

  return {
    livros,
    livrosEmprestados,
    isAdmin,
    mensagem,
    carregando,
    excluirLivro,
  };
}

function BooksAvailable() {
  const {
    livros,
    livrosEmprestados,
    isAdmin,
    mensagem,
    carregando,
    excluirLivro,
  } = useBooksAvailable();
  const livrosDisponiveis = livros.filter(
    (livro) => !livrosEmprestados.includes(livro.id),
  );

  return (
    <>
      <main>
        <h1>Livros disponíveis</h1>
        <div id="listaLivros">
          {!carregando && livrosDisponiveis.length === 0 && !mensagem && (
            <p>Nenhum livro disponível no momento.</p>
          )}
          {livrosDisponiveis.map((livro) => (
            <div className="livro" key={livro.id}>
              <h3>Nome: {livro.title}</h3>
              <p>Autor: {livro.autor}</p>
              <p>Ano: {livro.ano}</p>
              <button
                type="button"
                onClick={() => {
                  window.location.href = `/novo-emprestimo?livroId=${livro.id}`;
                }}
              >
                Emprestar
              </button>
              {isAdmin && (
                <button type="button" onClick={() => excluirLivro(livro.id)}>
                  Excluir livro
                </button>
              )}
              <hr />
            </div>
          ))}
        </div>
        {carregando && <p role="status">Carregando livros...</p>}
        {mensagem && <p role="status">{mensagem}</p>}
      </main>
      <button type="button" onClick={() => (window.location.href = '/index')}>
        Voltar
      </button>
      <button type="button" onClick={() => (window.location.href = '/logout')}>
        Sair
      </button>
    </>
  );
}

export default BooksAvailable;
