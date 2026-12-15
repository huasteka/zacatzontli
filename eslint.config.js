// Code conventions for this app, checked by `npm run lint` and `npm test`.
// Rule reference: https://eslint.org/docs/latest/rules, https://eslint.style/rules
const stylistic = require('@stylistic/eslint-plugin');
const globals = require('globals');
const nodePlugin = require('eslint-plugin-n');

module.exports = [
  {
    ignores: ['.tmp/**', 'assets/**', 'coverage/**'],
  },
  {
    files: ['**/*.js'],

    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        // Sails globals, including the globalId of each model.
        sails: 'readonly',
        _: 'readonly',
        User: 'readonly',
        // the in-memory Redis of the tests
        redisData: 'writable',
      },
    },

    plugins: {
      '@stylistic': stylistic,
      n: nodePlugin,
    },

    rules: {
      'block-scoped-var': 'error',
      'camelcase': ['warn', { properties: 'always' }],
      'curly': 'warn',
      'eqeqeq': ['error', 'always'],
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-labels': 'error',
      'no-redeclare': 'warn',
      'no-return-assign': ['error', 'always'],
      'no-sequences': 'error',
      // If enabled, every global used by the app must be listed above.
      'no-undef': 'off',
      'no-unexpected-multiline': 'warn',
      'no-unreachable': 'warn',
      'no-unused-vars': ['warn', {
        caughtErrors: 'all',
        caughtErrorsIgnorePattern: '^unused($|[A-Z].*$)',
        argsIgnorePattern: '^unused($|[A-Z].*$)',
        varsIgnorePattern: '^unused($|[A-Z].*$)',
      }],
      'no-use-before-define': ['error', { functions: false }],
      'one-var': ['warn', 'never'],
      'prefer-arrow-callback': ['warn', { allowNamedFunctions: true }],

      'n/callback-return': ['error', ['done', 'proceed', 'next', 'onwards', 'callback', 'cb']],
      'n/handle-callback-err': 'error',

      '@stylistic/comma-style': ['warn', 'last'],
      '@stylistic/eol-last': 'warn',
      '@stylistic/indent': ['warn', 2, {
        SwitchCase: 1,
        MemberExpression: 'off',
        FunctionDeclaration: { body: 1, parameters: 'off' },
        FunctionExpression: { body: 1, parameters: 'off' },
        CallExpression: { arguments: 'off' },
        ArrayExpression: 1,
        ObjectExpression: 1,
        ignoredNodes: ['ConditionalExpression'],
      }],
      '@stylistic/no-extra-semi': 'warn',
      '@stylistic/no-mixed-spaces-and-tabs': ['error', 'smart-tabs'],
      '@stylistic/no-trailing-spaces': 'warn',
      '@stylistic/quotes': ['warn', 'single', { avoidEscape: false, allowTemplateLiterals: 'always' }],
      '@stylistic/semi': ['warn', 'always'],
      '@stylistic/semi-spacing': ['warn', { before: false, after: true }],
      '@stylistic/semi-style': ['warn', 'last'],
    },
  },
  {
    files: ['test/**/*.js'],
    languageOptions: {
      globals: globals.mocha,
    },
  },
];
