// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import prettierConfigRecommended from 'eslint-config-prettier'

export default withNuxt(
  prettierConfigRecommended,
  {
    rules: {
      'no-console': 'warn',
      'no-debugger': 'warn',
    },
  }
)