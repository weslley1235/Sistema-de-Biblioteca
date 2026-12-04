import { useEffect, useState } from 'react';

interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

export function useBooksAvailable() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [livrosEmprestados, setLivrosEmprestados] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mensagem, setMensagem] = useState('');

  async function carregarLivros() {
    try {
      const [respostaLivros, respostaEmprestimos, respostaUsuario] =
        await Promise.all([
          fetch('/livro'),
          fetch('/emprestimo/livros-ativos'),
          fetch('/user/me'),
        ]);
      if (!respostaLivros.ok) throw new Error();

      const dadosLivros: Livro[] = await respostaLivros.json();
      const dadosEmprestimos: string[] = respostaEmprestimos.ok
        ? await respostaEmprestimos.json()
        : [];

      setLivros(Array.isArray(dadosLivros) ? dadosLivros : []);
      setLivrosEmprestados(
        Array.isArray(dadosEmprestimos) ? dadosEmprestimos : [],
      );
      if (respostaUsuario.ok) {
        const usuario: { tipoUsu?: string } = await respostaUsuario.json();
        setIsAdmin(usuario.tipoUsu === 'administracao');
      }
    } catch {
      setMensagem('Erro ao carregar livros disponíveis.');
    }
  }

  useEffect(() => {
    let cancelado = false;

    Promise.all([
      fetch('/livro'),
      fetch('/emprestimo/livros-ativos'),
      fetch('/user/me'),
    ])
      .then(async ([respostaLivros, respostaEmprestimos, respostaUsuario]) => {
        if (!respostaLivros.ok) throw new Error();

        const dadosLivros: Livro[] = await respostaLivros.json();
        const dadosEmprestimos: string[] = respostaEmprestimos.ok
          ? await respostaEmprestimos.json()
          : [];
        let admin = false;

        if (respostaUsuario.ok) {
          const usuario: { tipoUsu?: string } = await respostaUsuario.json();
          admin = usuario.tipoUsu === 'administracao';
        }

        if (!cancelado) {
          setLivros(Array.isArray(dadosLivros) ? dadosLivros : []);
          setLivrosEmprestados(
            Array.isArray(dadosEmprestimos) ? dadosEmprestimos : [],
          );
          setIsAdmin(admin);
        }
      })
      .catch(() => {
        if (!cancelado) setMensagem('Erro ao carregar livros disponíveis. ');
      });
    return () => {
      cancelado = true;
    };
  }, []);

  async function excluirLivro(id: string) {
    if (!window.confirm('Deseja realmente excluir este livro?')) return;

    try {
      const resposta = await fetch(`/livro/${id}`, { method: 'DELETE' });
      const resultado: { mensagem?: string; message?: string } =
        await resposta.json();
      window.alert(resultado.mensagem || resultado.message);
      if (resposta.ok) await carregarLivros();
    } catch {
      window.alert('Não foi possível excluir o livro.');
    }
  }

  return { livros, livrosEmprestados, isAdmin, mensagem, excluirLivro };
}

function BooksAvailable() {
  const { livros, livrosEmprestados, isAdmin, mensagem, excluirLivro } =
    useBooksAvailable();
  const livrosDisponiveis = livros.filter(
    (livro) => !livrosEmprestados.includes(livro.id),
  );

  return (
    <>
      <main>
        <h1>Livros disponíveis</h1>
        <div id="listaLivros">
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
