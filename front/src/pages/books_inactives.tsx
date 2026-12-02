import { useBooksInactives } from './js/books_inactives';

function BooksInactives() {
  const { livros, mensagem, reativarLivro, excluirLivro } =
    useBooksInactives();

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
                  <p><strong>Autor:</strong> {livro.autor}</p>
                  <p><strong>Ano:</strong> {livro.ano}</p>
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
      <a className="menu-botao" href="/logout">Sair</a>
    </>
  );
}

export default BooksInactives;
