import js from '@eslint/js';
import globals from 'globals';
export default [
  { ignores: ['.tmp/**', 'dist/**', '_build/**', 'playwright-report/**', 'test-results/**'] },
  js.configs.recommended,
  { languageOptions: { globals: globals.node } },
  {
    files: ['site/**/*.js', 'src/*.js', 'tests/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
];
