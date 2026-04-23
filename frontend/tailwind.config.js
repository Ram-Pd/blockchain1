/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // CarbonChain Color Palette
        cream: '#F5F3EE',
        'forest-green': '#1C2B1A',
        'medium-green': '#2D5A27',
        'sage-green': '#E8EDE6',
        'sage-dark': '#C8D4C4',
        'text-dark': '#1C1C17',
        'text-muted': '#6B6B5F',
        'text-light': '#A8B8A4',
        'accent-gold': '#D4C685',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'hero': ['80px', { lineHeight: '1.1', fontWeight: '400' }],
        'section': ['56px', { lineHeight: '1.2', fontWeight: '400' }],
        'stat': ['64px', { lineHeight: '1.1', fontWeight: '400' }],
      },
      spacing: {
        'section': '100px',
        'section-mobile': '60px',
      },
      maxWidth: {
        'content': '1200px',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'marquee': 'marquee 30s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}
