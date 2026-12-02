import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import booksAvailable from './pages/books_available';
import booksBorrowed from './pages/books_borrowed';
import booksInactives from './pages/books_inactives';
import home from './pages';
import listUsers from './pages/list_users';
import login from './pages/login';
import newLoan from './pages/new_loan';
import userRegister from './pages/user_register';
import './index.css';
import './pages/css/styles.css';
import './pages/css/dashboard.css';

const pages = {
  '/': userRegister,
  '/cadastro-usu': userRegister,
  '/cadastro_usu.html': userRegister,
  '/login': login,
  '/login.html': login,
  '/index': home,
  '/index.html': home,
  '/usuarios': listUsers,
  '/listaUsuarios.html': listUsers,
  '/livros-disponiveis': booksAvailable,
  '/livros_disponiveis.html': booksAvailable,
  '/livros-emprestados': booksBorrowed,
  '/livros_emprestados.html': booksBorrowed,
  '/livros-inativos': booksInactives,
  '/livros_inativos.html': booksInactives,
  '/novo-emprestimo': newLoan,
  '/novo_emprestimo.html': newLoan,
} as const;


function App() {
  const Page = pages[window.location.pathname as keyof typeof pages];

  if (!Page) {
    return <main><h1>Página não encontrada</h1></main>;
  }

  return <Page />;
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Elemento raiz do React não encontrado.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
