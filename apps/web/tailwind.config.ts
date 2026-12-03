import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        cinema: {
          bg: '#0B0D12',
          surface: '#141821',
          card: '#1A202C',
          accent: '#E50914',
        },
      },
    },
  },
  plugins: [],
};

export default config;
