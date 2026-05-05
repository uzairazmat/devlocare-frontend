import type { Config } from 'tailwindcss';

/**
 * Tailwind config — DevloCare frontend.
 *
 * Color tokens map to CSS variables defined in src/styles/tokens.css.
 * Light mode is :root; dark mode is [data-theme="dark"]. This means a
 * single set of utilities (`bg-app`, `text-body`, `border-strong`, ...)
 * works in both themes — no `dark:` prefixes needed in components.
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', md: '2rem' },
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        // Surface tokens — wrapped in rgb(... / <alpha-value>) so opacity
        // modifiers (bg-app/50 etc.) work. Tokens are RGB triplets in tokens.css.
        app: 'rgb(var(--bg-app) / <alpha-value>)',
        card: 'rgb(var(--bg-card) / <alpha-value>)',
        soft: 'rgb(var(--bg-soft) / <alpha-value>)',
        hover: 'rgb(var(--bg-hover) / <alpha-value>)',

        // Borders
        border: {
          DEFAULT: 'rgb(var(--border) / <alpha-value>)',
          strong: 'rgb(var(--border-strong) / <alpha-value>)',
        },

        // Text
        text: {
          main: 'rgb(var(--text-main) / <alpha-value>)',
          heading: 'rgb(var(--text-heading) / <alpha-value>)',
          body: 'rgb(var(--text-body) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
          disabled: 'rgb(var(--text-disabled) / <alpha-value>)',
        },

        // Brand
        primary: {
          DEFAULT: 'rgb(var(--primary) / <alpha-value>)',
          hover: 'rgb(var(--primary-hover) / <alpha-value>)',
          // Foreground stays as a direct CSS variable (never used with opacity).
          foreground: 'var(--primary-foreground)',
        },
        secondary: 'rgb(var(--secondary) / <alpha-value>)',
        mint: 'rgb(var(--accent-mint) / <alpha-value>)',

        // Semantic
        success: 'rgb(var(--success) / <alpha-value>)',
        warning: 'rgb(var(--warning) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        info: 'rgb(var(--info) / <alpha-value>)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Manrope', 'Inter', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', '"Jameel Noori Nastaleeq"', 'serif'],
      },
      fontSize: {
        // Pinned scale — see DESIGN.md §3 typography
        'display': ['2.75rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        sm: '0 1px 2px rgba(9, 20, 19, 0.04)',
        md: '0 6px 16px -8px rgba(9, 20, 19, 0.08)',
      },
      keyframes: {
        'pulse-mint': {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'pulse-mint': 'pulse-mint 1.4s ease-in-out infinite',
        'fade-in': 'fade-in 200ms ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
