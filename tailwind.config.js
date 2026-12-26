/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        ink: '#13172b',
        cream: '#fbf5e8',
        beige: '#efe3ca',
        mint: '#5eead4',
        lavender: '#c4b5fd',
        electric: '#2563eb',
        toonOrange: '#ff6b35',
      },
      boxShadow: {
        toon: '4px 4px 0px #13172b',
        'toon-sm': '2px 2px 0px #13172b',
        'toon-lg': '6px 6px 0px #13172b',
      },
    },
  },
  plugins: [],
};
