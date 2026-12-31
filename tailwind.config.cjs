module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        ink: '#2A1D17',
        panel: '#3B2A22',
        line: '#6B4F3A',
        slate: {
          950: '#2A1D17',
          900: '#3B2A22',
          800: '#4A352B',
          700: '#6B4F3A',
          600: '#8A6A52',
          500: '#A98467',
          400: '#C9A98F',
          300: '#D8BBA4',
          200: '#E8CDB8',
          100: '#FFE1CB'
        },
        emerald: {
          300: '#FFE1CB',
          400: '#BB8153',
          500: '#A96F45'
        },
        red: {
          300: '#F0A58A',
          400: '#D97757',
          500: '#C96A4A'
        }
      }
    }
  },
  plugins: []
};
