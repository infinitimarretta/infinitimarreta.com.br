import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import astro from 'eslint-plugin-astro'
import vue from 'eslint-plugin-vue'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import ts from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['dist/', '.astro/', '.edge/', 'azion/', 'prototipo/']),
  js.configs.recommended,
  ts.configs.recommended,
  vue.configs['flat/recommended'],
  astro.configs.recommended,
  {
    files: ['src/**/*.{ts,vue,astro}'],
    languageOptions: { globals: globals.browser }
  },
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: ts.parser } },
    rules: {
      // Os tipos já dizem o que é opcional.
      'vue/require-default-prop': 'off',
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/define-emits-declaration': ['error', 'type-based']
    }
  },
  {
    files: ['*.config.{js,mjs}'],
    languageOptions: { globals: globals.node }
  },
  // Por último: desliga as regras que brigariam com o Prettier.
  prettier
])
