/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Official Noize Theme Colors (CSS Variable-backed)
        'nz-bg': 'rgb(var(--nz-bg-rgb) / <alpha-value>)',
        'nz-surface': 'rgb(var(--nz-surface-rgb) / <alpha-value>)',
        'nz-hover': 'rgb(var(--nz-hover-rgb) / <alpha-value>)',
        'nz-primary': 'rgb(var(--nz-primary-rgb) / <alpha-value>)',
        'nz-primary-hover': 'rgb(var(--nz-primary-hover-rgb) / <alpha-value>)',
        'nz-magenta': 'rgb(var(--nz-magenta-rgb) / <alpha-value>)',
        'nz-cyan': 'rgb(var(--nz-cyan-rgb) / <alpha-value>)',
        'nz-text': 'rgb(var(--nz-text-rgb) / <alpha-value>)',
        'nz-muted': 'rgb(var(--nz-muted-rgb) / <alpha-value>)',
        'nz-border': 'rgb(var(--nz-border-rgb) / <alpha-value>)',
        
        // Public editorial design tokens (Light/Dark aware)
        'pub-bg': 'var(--pub-bg)',
        'pub-fg': 'var(--pub-fg)',
        'pub-muted': 'var(--pub-muted)',
        'pub-border': 'var(--pub-border)',
        'pub-contrast-bg': 'var(--pub-contrast-bg)',
        'pub-contrast-fg': 'var(--pub-contrast-fg)',
        'pub-contrast-muted': 'var(--pub-contrast-muted)',
        'pub-contrast-border': 'var(--pub-contrast-border)',
        'pub-surface': 'var(--pub-surface)',
        'pub-accent': 'var(--pub-accent)',
        'pub-accent-hover': 'var(--pub-accent-hover)',
        'pub-accent-fg': 'var(--pub-accent-fg)',
        'pub-invert-bg': 'var(--pub-invert-bg)',
        'pub-invert-fg': 'var(--pub-invert-fg)',

        // Aliases for compatibility
        'custom-green': '#9D26FF',
        'custom-green-light': '#b347ff',
        'custom-green-dark': '#8215db',
        'bg-dark': '#070709',
        'dark': '#070709',
        'bg-card': '#0E0E13',
        'genba-canvas': '#070709',
        'genba-surface': '#0E0E13',
        'genba-accent': '#A855F7',
        'genba-magenta': '#C026D3',
        'genba-cyan': '#06B6D4',
        'accent-yellow': '#24C6F5',
        'accent-blue': '#24C6F5',
        'accent-emerald': '#FF1CE3',
        'aca-blue': '#24C6F5',
      },
      fontFamily: {
        'sans': ['Inter', 'Plus Jakarta Sans', 'sans-serif'],
        'display': ['Space Grotesk', 'Plus Jakarta Sans', 'sans-serif'],
        'poppins': ['Inter', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #9D26FF 0%, #FF1CE3 100%)',
        'gradient-cyan': 'linear-gradient(135deg, #24C6F5 0%, #9D26FF 100%)',
        'gradient-dark': 'linear-gradient(180deg, #09090B 0%, #13121D 100%)',
      },
      animation: {
        'pulse-custom': 'pulse-custom 2s infinite cubic-bezier(0.4, 0, 0.6, 1)',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        'pulse-custom': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(157, 38, 255, 0.6)' },
          '50%': { boxShadow: '0 0 0 10px rgba(157, 38, 255, 0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          'from': { 'box-shadow': '0 0 5px #9D26FF, 0 0 10px #9D26FF' },
          'to': { 'box-shadow': '0 0 15px #FF1CE3, 0 0 25px #24C6F5' },
        }
      },
    },
  },
  plugins: [],
}
