import { useEffect, useState, type FormEvent } from 'react';

interface Livro {
  id: string;
  title: string;
  autor: string;
  ano: number;
}

interface Emprestimo {
  livroId: string;
  devolvido: boolean;
}

type DadosLivro = Pick<Livro, 'title' | 'autor'> & { ano: string };

const formularioVazio: DadosLivro = { title: '', autor: '', ano: '' };

export function useHome() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [emprestimos, setEmprestimos] = useState<Emprestimo[]>([]);
  const [dados, setDados] = useState(formularioVazio);
  const [livroEditando, setLivroEditando] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [nomeUsuario, setNomeUsuario] = useState('Usuário');
  const [agora, setAgora] = useState(new Date());

  async function carregarLivros() {
    try {
      const [respostaLivros, respostaEmprestimos] = await Promise.all([
        fetch('/livro'),
        fetch('/emprestimo'),
      ]);

      if (!respostaLivros.ok) throw new Error('Erro ao carregar os livros.');

      const listaLivros: Livro[] = await respostaLivros.json();
      const listaEmprestimos: Emprestimo[] = respostaEmprestimos.ok
        ? await respostaEmprestimos.json()
        : [];

      setLivros(Array.isArray(listaLivros) ? listaLivros : []);
      setEmprestimos(
        Array.isArray(listaEmprestimos) ? listaEmprestimos : [],
      );
    } catch {
      setMensagem('Não foi possível carregar os livros.');
    }
  }

  async function carregarUsuario() {
    try {
      const resposta = await fetch('/user/me');
      if (!resposta.ok) return;
      const usuario: { nome?: string } = await resposta.json();
      setNomeUsuario(usuario.nome || 'Usuário');
    } catch {
      setNomeUsuario('Usuário');
    }
  }

  useEffect(() => {
    void carregarLivros();
    void carregarUsuario();

    const intervalo = window.setInterval(() => setAgora(new Date()), 1000);
    return () => window.clearInterval(intervalo);
  }, []);

  function alterarCampo(campo: keyof DadosLivro, valor: string) {
    setDados((atuais) => ({ ...atuais, [campo]: valor }));
  }

  function editarLivro(livro: Livro) {
    setDados({ title: livro.title, autor: livro.autor, ano: String(livro.ano) });
    setLivroEditando(livro.id);
    setMensagem('Edite os dados do livro e clique em salvar.');
  }

  async function salvarLivro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    try {
      const resposta = await fetch(
        livroEditando ? `/livro/${livroEditando}` : '/livro',
        {
          method: livroEditando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...dados, ano: Number(dados.ano) }),
        },
      );
      const resultado: { mensagem?: string } = await resposta.json();
      setMensagem(resultado.mensagem || 'Não foi possível salvar o livro.');

      if (!resposta.ok) return;

      setDados(formularioVazio);
      setLivroEditando(null);
      await carregarLivros();
    } catch {
      setMensagem('Erro ao salvar o livro.');
    }
  }

  async function excluirLivro(id: string) {
    try {
      const resposta = await fetch(`/livro/${id}`, { method: 'DELETE' });
      const resultado: { mensagem?: string } = await resposta.json();
      setMensagem(resultado.mensagem || 'Não foi possível excluir o livro.');
      if (resposta.ok) await carregarLivros();
    } catch {
      setMensagem('Erro ao excluir o livro.');
    }
  }

  const dataAtual = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(agora);
  const horaAtual = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(agora);

  return {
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
  };
}
