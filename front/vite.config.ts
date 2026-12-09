import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backend = `http://localhost:${env.PORT || '3333'}`;

  return {
    root: fileURLToPath(new URL('.', import.meta.url)),
    plugins: [react()],
    server: {
      proxy: {
        '/user': backend,
        '/login': backend,
        '/create': backend,
        '/cep': backend,
        '/livro': backend,
        '/emprestimo': backend,
        '/logout': backend,
      },
    },
  };
});
