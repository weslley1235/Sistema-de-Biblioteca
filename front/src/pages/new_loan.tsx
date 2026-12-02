import { useNewLoan } from './js/new_loan';

function NewLoan() {
  const {
    livro,
    nome,
    tel,
    cpf,
    dataEmprestimo,
    dataDevolucao,
    setNome,
    setTel,
    setCpf,
    setDataEmprestimo,
    setDataDevolucao,
    fazerEmprestimo,
  } = useNewLoan();

  return (
    <>
      <main>
        <h1>Novo empréstimo</h1>
        <div id="dadosLivro">
          {livro && (
            <>
              <h2>Livro escolhido</h2>
              <p>Nome: {livro.title}</p>
              <p>Autor: {livro.autor}</p>
              <p>Ano: {livro.ano}</p>
            </>
          )}
        </div>

        <h2>Dados do usuário</h2>
        <label>
          Nome:
          <input value={nome} onChange={(event) => setNome(event.target.value)} />
        </label>
        <label>
          Telefone:
          <input value={tel} onChange={(event) => setTel(event.target.value)} />
        </label>
        <label>
          CPF:
          <input value={cpf} onChange={(event) => setCpf(event.target.value)} />
        </label>
        <label>
          Data e hora do empréstimo:
          <input
            type="datetime-local"
            value={dataEmprestimo}
            onChange={(event) => setDataEmprestimo(event.target.value)}
          />
        </label>
        <label>
          Data e hora de devolução:
          <input
            type="datetime-local"
            value={dataDevolucao}
            onChange={(event) => setDataDevolucao(event.target.value)}
          />
        </label>

        <button type="button" onClick={fazerEmprestimo}>
          Confirmar empréstimo
        </button>
        <button
          type="button"
          onClick={() => (window.location.href = '/livros-disponiveis')}
        >
          Voltar
        </button>
      </main>
      <button type="button" onClick={() => (window.location.href = '/logout')}>
        Sair
      </button>
    </>
  );
}

export default NewLoan;
