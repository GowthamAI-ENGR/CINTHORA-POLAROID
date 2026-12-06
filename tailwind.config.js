/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F7F1E8',
        warmwhite: '#FFFDF9',
        softpink: '#EBCFD0',
        brown: '#795C4B',
        dark: '#292521',
        beige: '#E7DACA',
        blush: '#F3DDDE',
        sage: '#D9E2D5',
        sand: '#EFE4D3',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        hand: ['Caveat', 'cursive'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        script: ['"Dancing Script"', 'cursive'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(41, 37, 33, 0.18)',
        card: '0 6px 24px -10px rgba(41, 37, 33, 0.22)',
        polaroid: '0 14px 40px -18px rgba(41, 37, 33, 0.35)',
      },
      borderRadius: {
        xl2: '1.5rem',
      },
      keyframes: {
        'reveal-drop': {
          '0%': { transform: 'translateY(-24px) rotate(-3deg)', opacity: '0' },
          '60%': { transform: 'translateY(4px) rotate(1deg)', opacity: '1' },
          '100%': { transform: 'translateY(0) rotate(0deg)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pop-in': {
          '0%': { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'reveal-drop': 'reveal-drop 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.3s ease both',
        'pop-in': 'pop-in 0.25s ease both',
        float: 'float 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
