import { useListUsers } from './js/list_users';

function ListUsers() {
  const {
    usuarios,
    usuarioEditando,
    edicao,
    formEditarRef,
    cadastrarUsuario,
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
          <option value="administracao">Administração</option>
        </select>
        <label htmlFor="cepNovo">CEP:</label>
        <input id="cepNovo" name="cep" maxLength={8} required />
        <label htmlFor="stateNovo">Estado:</label>
        <input id="stateNovo" name="state" maxLength={2} required />
        <label htmlFor="cityNovo">Cidade:</label>
        <input id="cityNovo" name="city" required />
        <label htmlFor="streetNovo">Rua:</label>
        <input id="streetNovo" name="street" required />
        <button type="submit">Cadastrar</button>
      </form>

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
        <button type="button" onClick={cancelarEdicao}>Cancelar</button>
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
            <button
              type="button"
              onClick={() => excluirUsuario(usuario.id)}
            >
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
