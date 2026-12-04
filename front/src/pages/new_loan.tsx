import { useCallback, useEffect, useState } from 'react';
import { Input } from '../components';
interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

type FazerEmprestimoPayload = {
  usuarioId: string;
  livroId: string;
  nome: string;
  tel: string;
  cpf: string;
  dataEmprestimo: string;
  dataDevolucao: string;
};

type UsuarioResumo = {
  id: string;
  nome: string;
  cpf: string;
  tipoUsu: string;
};

export default function NewLoan() {
  const [livro, setLivro] = useState<Livro | null>(null);
  const [nome, setNome] = useState('');
  const [tel, setTel] = useState('');
  // const [cpf, setCpf] = useState('');
  const [dataEmprestimo, setDataEmprestimo] = useState('');
  const [dataDevolucao, setDataDevolucao] = useState('');
  const [usuarioLogado, setUsuarioLogado] = useState<UsuarioResumo | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioResumo[]>([]);
  const [enviando, setEnviando] = useState(false);
  const livroId = new URLSearchParams(window.location.search).get('livroId');
  const isAdmin = usuarioLogado?.tipoUsu === 'administracao';

  useEffect(() => {
    async function carregarLivro() {
      if (!livroId) {
        window.alert('Livro não informado.');
        return;
      }

      try {
        const resposta = await fetch(`/livro/${livroId}`);
        if (!resposta.ok) throw new Error();
        setLivro(await resposta.json());
      } catch {
        window.alert('Erro ao carregar o livro.');
      }
    }

    void carregarLivro();
  }, [livroId]);

  useEffect(() => {
    async function carregarUsuario() {
      try {
        const respostaUsuario = await fetch('/user/me');
        if (!respostaUsuario.ok) throw new Error();

        const usuario: UsuarioResumo = await respostaUsuario.json();
        setUsuarioLogado(usuario);

        if (usuario.tipoUsu === 'administracao') {
          const respostaUsuarios = await fetch('/user');
          if (!respostaUsuarios.ok) throw new Error();
          setUsuarios(await respostaUsuarios.json());
        }
      } catch {
        window.alert('Erro ao identificar o usuário logado.');
      }
    }

    void carregarUsuario();
  }, []);

  const fazerEmprestimo = useCallback(
    async (payload: FazerEmprestimoPayload) => {
      if (!dataEmprestimo || !dataDevolucao) {
        window.alert('Informe a data e a hora do empréstimo e da devolução.');
        return;
      }

      setEnviando(true);
      try {
        const resposta = await fetch('/emprestimo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const resultado: { mensagem?: string; dataEmprestimo?: string } =
          await resposta.json();

        if (!resposta.ok) {
          window.alert(resultado.mensagem || 'Erro ao realizar empréstimo.');
          return;
        }

        window.alert(
          `${resultado.mensagem}\nData do empréstimo: ${resultado.dataEmprestimo}`,
        );
        window.location.href = isAdmin
          ? '/livros-emprestados'
          : '/livros-disponiveis';
      } catch {
        window.alert('Erro ao realizar empréstimo.');
      } finally {
        setEnviando(false);
      }
    },
    [dataEmprestimo, dataDevolucao, isAdmin],
  );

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
        <form
          onSubmit={(event) => {
            event.preventDefault();

            const formData = new FormData(event.currentTarget);
            const dados = Object.fromEntries(formData.entries());
            const cpfInformado = String(dados.cpf ?? '').replace(/\D/g, '');
            const usuarioSelecionado = isAdmin
              ? usuarios.find(
                  (usuario) => usuario.cpf.replace(/\D/g, '') === cpfInformado,
                )
              : usuarioLogado;

            if (!usuarioSelecionado?.id) {
              window.alert(
                isAdmin
                  ? 'CPF não encontrado entre os usuários cadastrados.'
                  : 'Não foi possível identificar seu usuário.',
              );
              return;
            }

            fazerEmprestimo({
              ...dados,
              usuarioId: usuarioSelecionado.id,
              livroId: livroId ?? '',
              dataEmprestimo,
              dataDevolucao,
            } as FazerEmprestimoPayload);
          }}
        >
          <input type="hidden" name="livroId" value={livroId ?? ''} />
          <input
            type="hidden"
            name="usuarioId"
            value={usuarioLogado?.id ?? ''}
          />
          <label>
            Nome:
            <input
              name="nome"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
            />
          </label>
          <label>
            Telefone:
            <input
              name="tel"
              value={tel}
              onChange={(event) => setTel(event.target.value)}
            />
          </label>
          <Input labelText="CPF" name="cpf" />
          <label>
            Data e hora do empréstimo:
            <input
              id="dataEmprestimo"
              name="dataEmprestimo"
              type="datetime-local"
              value={dataEmprestimo}
              onChange={(event) => setDataEmprestimo(event.target.value)}
              required
            />
          </label>
          <label>
            Data e hora de devolução:
            <input
              id="dataDevolucao"
              name="dataDevolucao"
              type="datetime-local"
              value={dataDevolucao}
              onChange={(event) => setDataDevolucao(event.target.value)}
              required
            />
          </label>

          <button type="submit" disabled={enviando || !usuarioLogado || !livro}>
            {enviando ? 'Registrando...' : 'Confirmar empréstimo'}
          </button>
          <button
            type="button"
            onClick={() => (window.location.href = '/livros-disponiveis')}
          >
            Voltar
          </button>
        </form>
      </main>
      <button type="button" onClick={() => (window.location.href = '/logout')}>
        Sair
      </button>
    </>
  );
}
