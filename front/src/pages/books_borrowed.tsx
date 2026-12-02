import { useBooksBorrowed } from './js/books_borrowed';

function BooksBorrowed() {
  const { emprestimos, devolverLivro, formatarData } = useBooksBorrowed();

  return (
    <>
      <main>
        <h1>Livros emprestados</h1>
        <div id="listaEmprestimo">
          {emprestimos.length > 0 ? (
            emprestimos.map((item) => (
              <div className="livro" key={item.id}>
                <h3>Nome: {item.livro.title}</h3>
                <p>Ano: {item.livro.ano}</p>
                <p>Data do empréstimo: {formatarData(item.dataEmprestimo)}</p>
                <p>Data da devolução: {formatarData(item.dataDevolucao)}</p>
                <button type="button"onClick={() => devolverLivro(item.id)}>Devolver livro</button>
                <hr />
              </div>
            ))
          ) : (
            <p>Não existem livros emprestados no momento.</p>
          )}
        </div>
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

export default BooksBorrowed;
