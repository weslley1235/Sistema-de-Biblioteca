import { useEffect, useState } from 'react';

interface Emprestimo {
  id: string;
  livroId: string;
  dataEmprestimo: string | null;
  dataDevolucao: string | null;
  devolvido: boolean;
}

interface Livro {
  id: string;
  title: string;
  ano: number;
}

interface LivroEmprestado extends Emprestimo {
  livro: Livro;
}

export function useBooksBorrowed() {
  const [emprestimos, setEmprestimos] = useState<LivroEmprestado[]>([]);

  async function buscarEmprestimos(): Promise<LivroEmprestado[]> {
    const resposta = await fetch('/emprestimo');
    if (!resposta.ok) throw new Error();

    const dados: Emprestimo[] = await resposta.json();
    const ativos = dados.filter((emprestimo) => !emprestimo.devolvido);
    const comLivros = await Promise.all(
      ativos.map(async (emprestimo) => {
        const respostaLivro = await fetch(`/livro/${emprestimo.livroId}`);
        if (!respostaLivro.ok) return null;
        const livro: Livro = await respostaLivro.json();
        return { ...emprestimo, livro };
      }),
    );

    return comLivros.filter((item): item is LivroEmprestado => item !== null);
  }

  async function carregarEmprestimos() {
    try {
      setEmprestimos(await buscarEmprestimos());
    } catch {
      window.alert('Erro ao carregar os empréstimos.');
    }
  }

  useEffect(() => {
    let cancelado = false;

    buscarEmprestimos().then((dados) => {
      if (!cancelado) window.alert('Erro ao carregar empréstimos.');
    });
    return () => {
      cancelado = true;
    };
  });
  
  async function devolverLivro(id: string) {
    try {
      const resposta = await fetch(`/emprestimo/${id}`, { method: 'PUT' });
      const resultado: { mensagem?: string } = await resposta.json();
      window.alert(resultado.mensagem || 'Não foi possível devolver o livro.');
      if (resposta.ok) await carregarEmprestimos();
    } catch {
      window.alert('Erro ao devolver o livro.');
    }
  }

  function formatarData(data: string | null) {
    if (!data) return 'Data não informada';
    const convertida = new Date(data.replace(' ', 'T'));
    if (Number.isNaN(convertida.getTime())) return 'Data inválida';

    return convertida.toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  return { emprestimos, devolverLivro, formatarData };
}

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
                <button type="button" onClick={() => devolverLivro(item.id)}>
                  Devolver livro
                </button>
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
