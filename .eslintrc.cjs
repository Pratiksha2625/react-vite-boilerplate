// .eslintrc.cjs
module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  plugins: ['@typescript-eslint', 'react-hooks', 'react-refresh', 'prettier'],
  extends: [
    'plugin:@typescript-eslint/recommended', // ✅ TS rules
    'plugin:react-hooks/recommended',        // ✅ Hooks rules
    'plugin:prettier/recommended',           // ✅ Integrates Prettier
  ],
  settings: {
    react: {
      version: 'detect',
    },
  },
  rules: {
    'prefer-const': 'error',
    'no-var': 'error',
    'no-console': ['warn', { allow: ['warn', 'error'] }],

    // Use TS-aware unused vars rule
    'no-unused-vars': 'off',
    '@typescript-eslint/no-unused-vars': [
      'warn',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],

    // Keep Fast Refresh safe exports
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  },
  ignorePatterns: ['dist', 'build', 'node_modules', 'vite.config.ts'],
};
