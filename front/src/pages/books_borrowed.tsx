import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../api';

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
  const [isAdmin, setIsAdmin] = useState(false);

  const buscarEmprestimos = useCallback(async (): Promise<LivroEmprestado[]> => {
    const resposta = await apiFetch('/emprestimo');
    if (!resposta.ok) throw new Error();

    const dados: Emprestimo[] = await resposta.json();
    const ativos = dados.filter((emprestimo) => !emprestimo.devolvido);
    const comLivros = await Promise.all(
      ativos.map(async (emprestimo) => {
        const respostaLivro = await apiFetch(`/livro/${emprestimo.livroId}`);
        if (!respostaLivro.ok) return null;
        const livro: Livro = await respostaLivro.json();
        return { ...emprestimo, livro };
      }),
    );

    return comLivros.filter((item): item is LivroEmprestado => item !== null);
  }, []);

  const carregarEmprestimos = useCallback(async () => {
    try {
      setEmprestimos(await buscarEmprestimos());
    } catch {
      window.alert('Erro ao carregar os empréstimos.');
    }
  }, [buscarEmprestimos]);

  useEffect(() => {
    let cancelado = false;

    buscarEmprestimos()
      .then((dados) => {
        if (!cancelado) setEmprestimos(dados);
      })
      .catch(() => {
        if (!cancelado) window.alert('Erro ao carregar os empréstimos.');
      });

    apiFetch('/user/me')
      .then(async (resposta) => {
        if (!resposta.ok) return false;
        const usuario: { tipoUsu?: string } = await resposta.json();
        return usuario.tipoUsu === 'administracao';
      })
      .then((admin) => {
        if (!cancelado) setIsAdmin(admin);
      })
      .catch(() => {
        if (!cancelado) setIsAdmin(false);
      });

    return () => {
      cancelado = true;
    };
  }, [buscarEmprestimos]);

  async function devolverLivro(id: string) {
    try {
      const resposta = await apiFetch(`/emprestimo/${id}`, { method: 'PUT' });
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

  return { emprestimos, isAdmin, devolverLivro, formatarData };
}

function BooksBorrowed() {
  const { emprestimos, isAdmin, devolverLivro, formatarData } = useBooksBorrowed();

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
                {isAdmin && (
                  <button type="button" onClick={() => devolverLivro(item.id)}>
                    Devolver livro
                  </button>
                )}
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
