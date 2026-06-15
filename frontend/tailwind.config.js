/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          50:  '#fdf2f2',
          100: '#fce4e4',
          200: '#f9cece',
          300: '#f4a8a8',
          400: '#ed7474',
          500: '#e04646',
          600: '#cc2c2c',
          700: '#ab2020',
          800: '#8B1A1A',
          900: '#741717',
          950: '#3e0808',
        },
        gold: {
          50:  '#fdfaee',
          100: '#faf3d0',
          200: '#f4e49e',
          300: '#edd065',
          400: '#e6bc3c',
          500: '#C9A84C',
          600: '#b8891e',
          700: '#97671a',
          800: '#7c521b',
          900: '#6a441b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
