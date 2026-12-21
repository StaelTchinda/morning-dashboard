import jsx from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import react from 'eslint-config-react-app'

export default [
  { ignores: ['dist', 'node_modules'] },
  { languageOptions: { globals: globals.browser } },
  jsx.configs.flat,
  ...react.flatConfigs.recommended,
  ...react.flatConfigs.jsdoc,
  tseslint.configs.recommended,
]
