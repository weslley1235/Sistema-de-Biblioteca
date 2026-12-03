import { useCallback, useEffect, useState } from 'react';
import { Input } from '../components';
interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

type FazerEmprestimoPayload = {
  livroId: string;
  nome: string;
  tel: string;
  cpf: string;
  dataEmprestimo: string;
  dataDevolucao: string;
};

export default function NewLoan() {
  const [livro, setLivro] = useState<Livro | null>(null);
  const [nome, setNome] = useState('');
  const [tel, setTel] = useState('');
  // const [cpf, setCpf] = useState('');
  const [dataEmprestimo, setDataEmprestimo] = useState('');
  const [dataDevolucao, setDataDevolucao] = useState('');
  const livroId = new URLSearchParams(window.location.search).get('livroId');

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

  const fazerEmprestimo = useCallback((payload: FazerEmprestimoPayload) => {
    console.log(dataEmprestimo);
    // sem dependencia
    // render 1 = ''
    // submit
    // render 2 = ''

    //com dependencia
    // render 1 = ''
    // submit
    // render 2 = 'valor'
    if (!dataEmprestimo || !dataDevolucao) {
      window.alert('Informe a data e a hora do empréstimo e da devolução.');
      return;
    }

    fetch('/emprestimo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((resposta) => {
        resposta
          .json()
          .then((resultado: { mensagem?: string; dataEmprestimo?: string }) => {
            if (!resposta.ok) {
              window.alert(
                resultado.mensagem || 'Erro ao realizar empréstimo.',
              );
              return;
            }

            window.alert(
              `${resultado.mensagem}\nData do empréstimo: ${resultado.dataEmprestimo}`,
            );
          });

        window.location.href = '/livros-emprestados';
      })
      .catch(() => window.alert('Erro ao realizar empréstimo.'));
  }, []);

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

            const formData = new FormData(event.target);
            const dados = Object.fromEntries(formData.entries());

            fazerEmprestimo(dados as FazerEmprestimoPayload);
          }}
        >
          <label>
            Nome:
            <input
              value={nome}
              onChange={(event) => setNome(event.target.value)}
            />
          </label>
          <label>
            Telefone:
            <input
              value={tel}
              onChange={(event) => setTel(event.target.value)}
            />
          </label>
          <Input labelText="CPF" />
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

          <button type="submit">Confirmar empréstimo</button>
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
