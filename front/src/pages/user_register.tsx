import { useState } from 'react';
import { useUserRegister } from './js/user_register';

function UserRegister() {
  const [senhaLoginVisivel, setSenhaLoginVisivel] = useState(false);
  const {
    login,
    aba,
    dados,
    mensagem,
    setAba,
    alterarCampo,
    preencherEndereco,
    cadastrar,
  } = useUserRegister();

  return (
    <div className="pagina-acesso">
      <div className="cartao-acesso">
        <div className="marca">
          <h2>Biblioteca</h2>
          <p>Sistema de gerenciamento</p>
        </div>

        <div className="abas-acesso">
          <button
            type="button"
            id="abaLogin"
            className={`aba ${aba === 'login' ? 'ativa' : ''}`}
            onClick={() => setAba('login')}
          >
            Login
          </button>

          <button
            type="button"
            id="abaCadastro"
            className={`aba ${aba === 'cadastro' ? 'ativa' : ''}`}
            onClick={() => setAba('cadastro')}
          >
            Cadastrar usuário
          </button>
        </div>

        <div
          id="painelLogin"
          className="painel-acesso"
          hidden={aba !== 'login'}
        >
          <h1>Bem-vindo de volta</h1>
          <form id="formLogin" onSubmit={login.entrar}>
            <label htmlFor="tipoLogin">Tipo de usuário:</label>
            <select
              id="tipoLogin"
              value={login.tipoUsu}
              onChange={(event) =>
                login.setTipoUsu(event.target.value as typeof login.tipoUsu)
              }
              required
            >
              <option value="">Selecione</option>
              <option value="Aluno">Aluno</option>
              <option value="Professor">Professor</option>
              <option value="administracao">Administração</option>
            </select>

            {login.tipoUsu === 'administracao' ? (
              <div id="campoMatriculaLogin">
                <label htmlFor="matriculaLogin">Matrícula:</label>
                <input
                  type="text"
                  id="matriculaLogin"
                  maxLength={15}
                  value={login.matricula}
                  onChange={(event) => login.setMatricula(event.target.value)}
                  required
                />
              </div>
            ) : login.tipoUsu ? (
              <div id="campoCpfLogin">
                <label htmlFor="cpfLogin">CPF:</label>
                <input
                  type="text"
                  id="cpfLogin"
                  maxLength={11}
                  value={login.cpf}
                  onChange={(event) => login.setCpf(event.target.value)}
                  required
                />
              </div>
            ) : null}

            <label htmlFor="emailLogin">E-mail:</label>
            <input
              type="email"
              id="emailLogin"
              value={login.email}
              onChange={(event) => login.setEmail(event.target.value)}
              required
            />
            <label htmlFor="senhaLogin">Senha:</label>
            <div className="campo-senha">
              <input
                type={senhaLoginVisivel ? 'text' : 'password'}
                id="senhaLogin"
                autoComplete="current-password"
                value={login.password}
                onChange={(event) => login.setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="alternar-senha"
                aria-label={
                  senhaLoginVisivel ? 'Ocultar senha' : 'Mostrar senha'
                }
                aria-pressed={senhaLoginVisivel}
                onClick={() => setSenhaLoginVisivel((visivel) => !visivel)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {senhaLoginVisivel ? (
                    <>
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A11 11 0 0112 5c5 0 9 7 9 7a15 15 0 01-4 4.8" />
                      <path d="M6.6 6.6C4.3 8 3 12 3 12s4 7 9 7a10 10 0 003-.5" />
                    </>
                  ) : (
                    <>
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
            <button type="submit">Entrar</button>
          </form>
          <p id="mensagemLogin" role="status">
            {login.mensagem}
          </p>
        </div>

        <div
          id="painelCadastro"
          className="painel-acesso"
          hidden={aba !== 'cadastro'}
        >
          <h1>Criar conta</h1>
          <form id="formulario" onSubmit={cadastrar}>
            <label htmlFor="nome">Nome:</label>
            <input
              type="text"
              id="nome"
              value={dados.nome}
              onChange={(event) => alterarCampo('nome', event.target.value)}
              required
            />
            <label htmlFor="email">E-mail:</label>
            <input
              type="email"
              id="email"
              value={dados.email}
              onChange={(event) => alterarCampo('email', event.target.value)}
              required
            />
            <label htmlFor="senha">Senha:</label>
            <input
              type="password"
              id="senha"
              autoComplete="new-password"
              minLength={8}
              value={dados.password}
              onChange={(event) => alterarCampo('password', event.target.value)}
              required
            />
            <label htmlFor="cpf">CPF:</label>
            <input
              type="text"
              id="cpf"
              maxLength={11}
              value={dados.cpf}
              onChange={(event) => alterarCampo('cpf', event.target.value)}
              required
            />
            <label htmlFor="tel">Telefone:</label>
            <input
              type="text"
              id="tel"
              maxLength={11}
              value={dados.tel}
              onChange={(event) => alterarCampo('tel', event.target.value)}
              required
            />
            <label htmlFor="tipoUsu">Tipo de usuário:</label>
            <select
              id="tipoUsu"
              value={dados.tipoUsu}
              onChange={(event) => alterarCampo('tipoUsu', event.target.value)}
              required
            >
              <option value="">Selecione</option>
              <option value="Professor">Professor</option>
              <option value="Aluno">Aluno</option>
            </select>
            <label htmlFor="cep">CEP:</label>
            <input
              type="text"
              id="cep"
              maxLength={8}
              value={dados.cep}
              onChange={(event) => {
                const cep = event.target.value;
                alterarCampo('cep', cep);
                if (cep.replace(/\D/g, '').length === 8) {
                  void preencherEndereco(cep);
                }
              }}
              required
            />
            <label htmlFor="state">Estado:</label>
            <input
              type="text"
              id="state"
              maxLength={2}
              value={dados.state}
              onChange={(event) => alterarCampo('state', event.target.value)}
              required
            />
            <label htmlFor="city">Cidade:</label>
            <input
              type="text"
              id="city"
              value={dados.city}
              onChange={(event) => alterarCampo('city', event.target.value)}
              required
            />
            <label htmlFor="street">Rua:</label>
            <input
              type="text"
              id="street"
              value={dados.street}
              onChange={(event) => alterarCampo('street', event.target.value)}
              required
            />
            <button type="submit">Cadastrar usuário</button>
          </form>
          <p id="mensagem" role="status">
            {mensagem}
          </p>
        </div>
      </div>
    </div>
  );
}

export default UserRegister;
