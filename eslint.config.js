'use strict';

const prettier = require('eslint-config-prettier');
const tseslint = require('typescript-eslint');

/**
 * ESLint flat config (ESLint 10). Formatting is owned by Prettier;
 * this config owns correctness and test-suite hygiene:
 * no focused/skipped-by-accident tests, no hard-coded base URLs or
 * api keys in tests, no console noise.
 *
 * Phase 3 (TypeScript migration): .ts files get the typescript-eslint
 * recommended set (non-type-checked for now) plus the same hygiene
 * rules as .js, and the any/ts-ignore ratchet (both must stay at 0).
 * This config file itself stays JavaScript.
 */
const restrictedSyntax = [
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
    message: 'Base URLs belong in src/config/environments.ts or API_BASE_URL, not in code.',
  },
];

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
      'no-restricted-syntax': restrictedSyntax,
    },
  },
  // Scope the typescript-eslint set to .ts files only: unscoped, its
  // base config also lints the remaining .js layers (e.g. banning the
  // require() calls CommonJS files legitimately use mid-migration).
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ['**/*.ts'],
  })),
  {
    files: ['**/*.ts'],
    rules: {
      // Core rules that misfire on TypeScript; typescript-eslint
      // equivalents (or the compiler) own these checks.
      'no-unused-vars': 'off',
      'no-undef': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-check': false,
          minimumDescriptionLength: 10,
        },
      ],
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-console': 'error',
      'no-restricted-syntax': restrictedSyntax,
    },
  },
  {
    // The environment profiles are the one place the demo base URL lives.
    files: ['src/config/environments.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  prettier,
];
