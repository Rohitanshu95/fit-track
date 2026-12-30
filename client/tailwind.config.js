/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: '#030304',
        card: '#0D0D0F',
        surface: '#161619',
        volt: '#E5392B',
        crimson: '#E5392B',
        protein: '#38BDF8',
        carbs: '#FBBF24',
        fats: '#FB7185',
        fiber: '#34D399',
        warning: '#F97316',
        danger: '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Barlow Condensed', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderColor: {
        hairline: 'rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
};
