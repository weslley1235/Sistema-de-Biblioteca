import { useHome } from './js/home';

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
            <input
              type="text"
              id="title"
              placeholder="Título do livro"
              value={dados.title}
              onChange={(event) => alterarCampo('title', event.target.value)}
              required
            />
            <input
              type="text"
              id="autor"
              placeholder="Autor"
              value={dados.autor}
              onChange={(event) => alterarCampo('autor', event.target.value)}
              required
            />
            <input
              type="number"
              id="ano"
              placeholder="Ano"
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
