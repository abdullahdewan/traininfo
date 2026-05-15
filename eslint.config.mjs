// @ts-check
import prettierConfigRecommended from 'eslint-config-prettier';
import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt(prettierConfigRecommended, {
  rules: {
    'no-console': 'warn',
    'no-debugger': 'warn',
  },
});
