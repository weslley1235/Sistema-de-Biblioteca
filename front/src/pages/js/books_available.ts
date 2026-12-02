import { useEffect, useState } from 'react';

interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

export function useBooksAvailable() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [livrosEmprestados, setLivrosEmprestados] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mensagem, setMensagem] = useState('');

  async function carregarLivros() {
    try {
      const [respostaLivros, respostaEmprestimos, respostaUsuario] = await Promise.all([
        fetch('/livro'),
        fetch('/emprestimo/livros-ativos'),
        fetch('/user/me'),
      ]);
      if (!respostaLivros.ok) throw new Error();

      const dadosLivros: Livro[] = await respostaLivros.json();
      const dadosEmprestimos: string[] = respostaEmprestimos.ok
        ? await respostaEmprestimos.json()
        : [];

      setLivros(Array.isArray(dadosLivros) ? dadosLivros : []);
      setLivrosEmprestados(
        Array.isArray(dadosEmprestimos) ? dadosEmprestimos : [],
      );
      if (respostaUsuario.ok) {
        const usuario: { tipoUsu?: string } = await respostaUsuario.json();
        setIsAdmin(usuario.tipoUsu === 'administracao');
      }
    } catch {
      setMensagem('Erro ao carregar livros disponíveis.');
    }
  }

  useEffect(() => {
    void carregarLivros();
  }, []);

  async function excluirLivro(id: string) {
    if (!window.confirm('Deseja realmente excluir este livro?')) return;

    try {
      const resposta = await fetch(`/livro/${id}`, { method: 'DELETE' });
      const resultado: { mensagem?: string; message?: string } =
        await resposta.json();
      window.alert(resultado.mensagem || resultado.message);
      if (resposta.ok) await carregarLivros();
    } catch {
      window.alert('Não foi possível excluir o livro.');
    }
  }

  return { livros, livrosEmprestados, isAdmin, mensagem, excluirLivro };
}
