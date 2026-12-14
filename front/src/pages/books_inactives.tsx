import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

export function useBooksInactives() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [mensagem, setMensagem] = useState('');

  async function carregarLivros() {
    try {
      const resposta = await apiFetch('/livro?inactive=true');
      if (!resposta.ok) throw new Error();
      const dados: Livro[] = await resposta.json();
      setLivros(Array.isArray(dados) ? dados : []);
      setMensagem('');
    } catch {
      setMensagem('Erro ao carregar livros inativos.');
    }
  }

  useEffect(() => {
    let cancelado = false;

    apiFetch('/livro?inactive=true')
      .then(async (resposta) => {
        if (!resposta.ok) throw new Error();
        const dados: Livro[] = await resposta.json();

        if (!cancelado) {
          setLivros(Array.isArray(dados) ? dados : []);
          setMensagem('');
        }
      })
      .catch(() => {
        if (!cancelado) setMensagem('Erro ao carregar livros inativos.');
      });

    return () => {
      cancelado = true;
    };
  }, []);

  async function reativarLivro(id: string) {
    try {
      const resposta = await apiFetch(`/livro/${id}?reactivate=true`, {
        method: 'PUT',
      });
      if (!resposta.ok) throw new Error();
      await carregarLivros();
    } catch {
      window.alert('Não foi possível reativar o livro.');
    }
  }

  async function excluirLivro(id: string) {
    if (!window.confirm('Excluir o livro e seu histórico de empréstimos?')) {
      return;
    }

    try {
      const resposta = await apiFetch(`/livro/${id}?definitive=true`, {
        method: 'DELETE',
      });
      if (!resposta.ok) throw new Error();
      await carregarLivros();
    } catch {
      window.alert('Não foi possível excluir o livro.');
    }
  }

  return { livros, mensagem, reativarLivro, excluirLivro };
}

function BooksInactives() {
  const { livros, mensagem, reativarLivro, excluirLivro } = useBooksInactives();

  return (
    <>
      <main>
        <section className="livros">
          <h2>Livros inativos</h2>
          <p>Reative um livro ou exclua-o permanentemente.</p>
          <div id="listaLivrosInativos">
            {mensagem ? (
              <p role="status">{mensagem}</p>
            ) : livros.length === 0 ? (
              <p>Não existem livros inativos.</p>
            ) : (
              livros.map((livro) => (
                <div className="livro" key={livro.id}>
                  <div className="titulo-livro">
                    <h3>{livro.title}</h3>
                    <span className="status-livro">
                      <span className="bolinha" /> Inativo
                    </span>
                  </div>
                  <p>
                    <strong>Autor:</strong> {livro.autor}
                  </p>
                  <p>
                    <strong>Ano:</strong> {livro.ano}
                  </p>
                  <div className="botoes">
                    <button
                      type="button"
                      className="btn-atualizar"
                      onClick={() => reativarLivro(livro.id)}
                    >
                      Reativar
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
              ))
            )}
          </div>
        </section>
      </main>
      <button type="button" onClick={() => (window.location.href = '/index')}>
        Voltar
      </button>
      <a className="menu-botao" href="/logout">
        Sair
      </a>
    </>
  );
}

export default BooksInactives;
