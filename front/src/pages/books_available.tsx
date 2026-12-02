import { useBooksAvailable } from './js/books_available';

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
