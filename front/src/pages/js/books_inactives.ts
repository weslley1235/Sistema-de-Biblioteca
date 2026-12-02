import { useEffect, useState } from 'react';

interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

export function useBooksInactives() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [mensagem, setMensagem] = useState('');

  async function carregarLivros() {
    try {
      const resposta = await fetch('/livro?inactive=true');
      if (!resposta.ok) throw new Error();
      const dados: Livro[] = await resposta.json();
      setLivros(Array.isArray(dados) ? dados : []);
      setMensagem('');
    } catch {
      setMensagem('Erro ao carregar livros inativos.');
    }
  }

  useEffect(() => {
    void carregarLivros();
  }, []);

  async function reativarLivro(id: string) {
    try {
      const resposta = await fetch(`/livro/${id}?reactivate=true`, {
        method: 'PUT',
      });
      if (!resposta.ok) throw new Error();
      await carregarLivros();
    } catch {
      window.alert('Não foi possível reativar o livro.');
    }
  }

  async function excluirLivro(id: string) {
    if (
      !window.confirm('Excluir o livro e seu histórico de empréstimos?')
    ) {
      return;
    }

    try {
      const resposta = await fetch(`/livro/${id}?definitive=true`, {
        method: 'DELETE',
      });
      if (!resposta.ok) throw new Error();
      await carregarLivros();
    } catch {
      window.alert('Não foi possível excluir o livro.');
    }
  }

  return { livros, mensagem, reativarLivro, excluirLivro };
}
