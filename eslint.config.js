import js from '@eslint/js'
import globals from 'globals'
import pluginVue from 'eslint-plugin-vue'
import pluginQuasar from '@quasar/app-vite/eslint'

export default [
  // ignores node_modules, dist, .quasar and the other Quasar generated folders
  ...pluginQuasar.configs.recommended(),
  js.configs.recommended,

  // https://eslint.vuejs.org
  ...pluginVue.configs['flat/essential'],

  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',

      globals: {
        ...globals.browser,
        ...globals.node, // Electron, config files
        process: 'readonly'
      }
    },

    // add your custom rules here
    rules: {
      'prefer-promise-reject-errors': 'off',
      'vue/multi-word-component-names': 'off',

      // allow debugger during development only
      'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off'
    }
  }
]
