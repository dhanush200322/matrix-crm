import baseConfig from '@matrix-crm/config/eslint/base';

export default [
  ...baseConfig,
  {
    ignores: ['.next/**', 'next-env.d.ts'],
  },
];
