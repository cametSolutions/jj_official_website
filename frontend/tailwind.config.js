/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand colors used by the JJ Instrument Atlas visual system.
        ink: '#15334c',
        navy: '#103b63',
        navydeep: '#082b49',
        cobalt: '#17608f',
        aqua: '#43bfd1',
        steel: '#dbe6ec',
        mist: '#f2f7f9',
        muted: '#657b8e',
        brand: {
          ink: '#15334c',
          navy: '#103b63',
          deep: '#082b49',
          cobalt: '#17608f',
          cyan: '#43bfd1',
          paper: '#ffffff',
          mist: '#f2f7f9',
          steel: '#dbe6ec',
          muted: '#657b8e',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'Arial', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
        editorial: ['Manrope', 'DM Sans', 'sans-serif'],
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'plate-in': {
          from: { opacity: '0', transform: 'translate(16px, 8px) rotate(1deg)' },
          to: { opacity: '1', transform: 'translate(0) rotate(0)' },
        },
        'soft-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.55' },
        },
        orbit: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.2,.7,.2,1) both',
        'plate-in': 'plate-in .9s .1s cubic-bezier(.2,.7,.2,1) both',
        'soft-pulse': 'soft-pulse 2.8s ease-in-out infinite',
        'orbit-slow': 'orbit 40s linear infinite',
      },
    },
  },
  plugins: [],
};
