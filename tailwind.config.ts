import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF5A5F',
          hover: '#FF3339',
          light: '#FF7E82',
        },
        background: '#FFFFFF',
        text: {
          primary: '#222222',
          secondary: '#717171',
        },
      },
      borderRadius: {
        card: '8px',
      },
      boxShadow: {
        card: '0 2px 8px rgba(0, 0, 0, 0.12)',
        'card-hover': '0 4px 16px rgba(0, 0, 0, 0.16)',
      },
    },
  },
  plugins: [],
};

export default config;
