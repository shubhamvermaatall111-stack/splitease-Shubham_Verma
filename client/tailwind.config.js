/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Primary brand — vivid purple
        brand: {
          50: '#f6f4ff',
          100: '#ede9ff',
          200: '#ddd4ff',
          300: '#c3b2ff',
          400: '#a684ff',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        // Soft lavender surfaces
        lavender: {
          50: '#faf8ff',
          100: '#f4f0ff',
          200: '#eae2ff',
          300: '#dacbff',
          400: '#c3aaff',
          500: '#a982ff',
        },
        // Festive birthday accents — pink, coral, gold
        festive: {
          50: '#fff1f5',
          100: '#ffe4ec',
          200: '#fecdd9',
          300: '#fda4bd',
          400: '#fb718f',
          500: '#f43f6f',
          600: '#e11d52',
          700: '#be123c',
        },
        coral: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        // Neutral ink scale tuned to a violet hue
        ink: {
          50: '#f7f6fb',
          100: '#eeeCF7',
          200: '#ddd9ee',
          300: '#c2bcdd',
          400: '#9b93bd',
          500: '#7a719e',
          600: '#5f5780',
          700: '#4a436a',
          800: '#332e4c',
          900: '#1e1a33',
          950: '#120f21',
        },
        success: { 50: '#ecfdf5', 100: '#d1fae5', 500: '#10b981', 600: '#059669', 700: '#047857' },
        danger: { 50: '#fef2f2', 100: '#fee2e2', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c' },
        warning: { 50: '#fffbeb', 100: '#fef3c7', 500: '#f59e0b', 600: '#d97706' },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(30, 26, 51, 0.04), 0 8px 24px -12px rgba(124, 58, 237, 0.18)',
        card: '0 1px 3px rgba(30, 26, 51, 0.05), 0 12px 32px -16px rgba(76, 29, 149, 0.22)',
        glow: '0 0 0 1px rgba(139, 92, 246, 0.12), 0 18px 40px -18px rgba(124, 58, 237, 0.45)',
        'glow-pink': '0 0 0 1px rgba(244, 63, 111, 0.12), 0 18px 40px -18px rgba(225, 29, 82, 0.4)',
        'glow-gold': '0 0 0 1px rgba(245, 158, 11, 0.15), 0 18px 40px -18px rgba(217, 119, 6, 0.4)',
        'glow-coral': '0 0 0 1px rgba(251, 146, 60, 0.15), 0 18px 40px -18px rgba(234, 88, 12, 0.38)',
        festive: '0 10px 40px -12px rgba(225, 29, 82, 0.35)',
        'festive-lg': '0 18px 50px -16px rgba(225, 29, 82, 0.45)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.6)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-16px) rotate(3deg)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        bounce: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        sparkle: {
          '0%, 100%': { opacity: '0.2', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
        confetti: {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: '0' },
        },
        aurora: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)', opacity: '0.85' },
          '33%': { transform: 'translate3d(6%, -5%, 0) scale(1.18)', opacity: '1' },
          '66%': { transform: 'translate3d(-5%, 6%, 0) scale(1.08)', opacity: '0.9' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'scale(0.85) translateY(8px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        shine: {
          '0%': { transform: 'translateX(-130%) skewX(-12deg)' },
          '55%, 100%': { transform: 'translateX(230%) skewX(-12deg)' },
        },
        'float-x': {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(14px)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out both',
        'fade-up': 'fade-up 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scale-in 0.2s ease-out both',
        'slide-in-right': 'slide-in-right 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 7s ease-in-out infinite',
        wiggle: 'wiggle 2.5s ease-in-out infinite',
        bounce: 'bounce 2s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
        sparkle: 'sparkle 2.5s ease-in-out infinite',
        confetti: 'confetti linear infinite',
        aurora: 'aurora 18s ease-in-out infinite',
        'aurora-slow': 'aurora 26s ease-in-out infinite',
        marquee: 'marquee 32s linear infinite',
        'pop-in': 'pop-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        shine: 'shine 4.5s ease-in-out infinite',
        'float-x': 'float-x 9s ease-in-out infinite',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%)',
        'festive-gradient': 'linear-gradient(135deg, #e11d52 0%, #f43f6f 40%, #a855f7 100%)',
        'gold-gradient': 'linear-gradient(135deg, #f59e0b 0%, #fcd34d 50%, #f59e0b 100%)',
        'festive-sheen': 'linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.6) 50%, transparent 80%)',
        'lavender-mesh':
          'radial-gradient(at 12% 18%, rgba(167,139,250,0.28) 0px, transparent 55%), radial-gradient(at 88% 12%, rgba(244,114,182,0.20) 0px, transparent 50%), radial-gradient(at 70% 90%, rgba(129,140,248,0.22) 0px, transparent 55%)',
        'birthday-mesh':
          'radial-gradient(at 12% 18%, rgba(244,63,111,0.18) 0px, transparent 55%), radial-gradient(at 88% 12%, rgba(168,85,247,0.20) 0px, transparent 50%), radial-gradient(at 70% 90%, rgba(251,146,60,0.14) 0px, transparent 55%)',
      },
    },
  },
  plugins: [],
};
