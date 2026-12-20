'use strict';

const prettier = require('eslint-config-prettier');

/**
 * ESLint flat config (ESLint 10). Formatting is owned by Prettier;
 * this config owns correctness and test-suite hygiene:
 * no focused/skipped-by-accident tests, no hard-coded base URLs or
 * api keys in tests, no console noise.
 */
module.exports = [
  {
    ignores: ['node_modules/**', 'playwright-report/**', 'test-results/**', 'coverage/**'],
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'commonjs',
      globals: {
        console: 'readonly',
        process: 'readonly',
        require: 'readonly',
        module: 'writable',
        exports: 'writable',
        __dirname: 'readonly',
        __filename: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        URL: 'readonly',
        Buffer: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-undef': 'error',
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-console': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.object.name='test'][callee.property.name='only']",
          message: 'Focused tests (test.only) must not be committed.',
        },
        {
          selector: "CallExpression[callee.object.name='test'][callee.property.name='skip']",
          message: 'Use test.fixme with a documented reason instead of test.skip.',
        },
        {
          selector: 'Literal[value=/petstore\\.swagger\\.io/]',
          message: 'Base URLs belong in src/config/environments.js or API_BASE_URL, not in code.',
        },
      ],
    },
  },
  {
    // The environment profiles are the one place the demo base URL lives.
    files: ['src/config/environments.js'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  prettier,
];
