import { useEffect, useState } from 'react';

interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

export function useNewLoan() {
  const [livro, setLivro] = useState<Livro | null>(null);
  const [nome, setNome] = useState('');
  const [tel, setTel] = useState('');
  const [cpf, setCpf] = useState('');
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

  async function fazerEmprestimo() {
    if (!dataEmprestimo || !dataDevolucao) {
      window.alert('Informe a data e a hora do empréstimo e da devolução.');
      return;
    }

    try {
      const resposta = await fetch('/emprestimo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          livroId,
          nome,
          tel,
          cpf,
          dataEmprestimo,
          dataDevolucao,
        }),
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
      window.location.href = '/livros-emprestados';
    } catch {
      window.alert('Erro ao realizar empréstimo.');
    }
  }

  return {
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
  };
}
