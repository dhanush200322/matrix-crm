import type { Config } from 'tailwindcss';
import matrixPreset from '@matrix-crm/config/tailwind/preset';

const config: Config = {
  darkMode: 'class',
  presets: [matrixPreset],
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
