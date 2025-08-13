module.exports = {
  env: {
    node: true,
    es2021: true,
  },
  extends: [
    'eslint:recommended',
  ],
  parserOptions: {
    ecmaVersion: 12,
    sourceType: 'script', // Use 'script' for CommonJS
  },
  rules: {
    // Suppress CommonJS module warnings
    'import/no-commonjs': 'off',
    'unicorn/prefer-module': 'off',
    // Allow console.log in development
    'no-console': process.env.NODE_ENV === 'production' ? 'error' : 'warn',
    // Other common rules
    'no-unused-vars': 'warn',
    'no-undef': 'error',
  },
  globals: {
    process: 'readonly',
    __dirname: 'readonly',
    __filename: 'readonly',
    module: 'readonly',
    require: 'readonly',
    exports: 'readonly',
  },
};
