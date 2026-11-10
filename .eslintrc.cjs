module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true,
    browser: true,
  },
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'prettier'],
  rules: {
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/no-explicit-any': 'warn',
    'no-console': ['warn', { allow: ['info', 'warn', 'error'] }],
  },
  ignorePatterns: [
    'node_modules',
    'dist',
    'build',
    '.expo',
    '.expo-shared',
    'coverage',
    'data',
    '*.js',
    '*.cjs',
  ],
};
