import js from '@eslint/js';
import babelParser from '@babel/eslint-parser';
import globals from 'globals';
import prettier from 'eslint-config-prettier';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  { ignores: ['node_modules/', 'front/dist/', 'backend/dist/'] },
  js.configs.recommended,
  {
    files: ['server.js', 'database/**/*.js', 'backend/**/*.js', 'banco/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['front/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['front/**/*.{ts,tsx}'],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          plugins: [
            '@babel/plugin-syntax-jsx',
            ['@babel/plugin-syntax-typescript', { isTSX: true }],
          ],
        },
        sourceType: 'module',
      },
      globals: globals.browser,
    },
    rules: {
      'no-undef': 'off',
      'no-unused-vars': 'off',
    },
  },
  {
    files: ['front/**/*.tsx'],
    plugins: { react },
    settings: { react: { version: 'detect' } },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat['jsx-runtime'].rules,
    },
  },
  {
    files: ['front/**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.flat.recommended.rules,
  },
  {
    files: ['front/vite.config.ts'],
    languageOptions: { globals: globals.node },
  },
  prettier,
];
