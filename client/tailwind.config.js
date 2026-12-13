/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif']
      },
      colors: {
        odoo: {
          plum: '#714B67',
          'plum-dark': '#5D3B54',
          teal: '#017E84',
          'teal-dark': '#016368',
          marigold: '#E4A900',
          paper: '#F8F7F9',
          border: '#E5E1E8'
        }
      }
    }
  },
  plugins: []
};
