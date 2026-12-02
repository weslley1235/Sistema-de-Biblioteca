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

  async function carregarEmprestimos() {
    try {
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

      setEmprestimos(
        comLivros.filter(
          (item): item is LivroEmprestado => item !== null,
        ),
      );
    } catch {
      window.alert('Erro ao carregar os empréstimos.');
    }
  }

  useEffect(() => {
    void carregarEmprestimos();
  }, []);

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
