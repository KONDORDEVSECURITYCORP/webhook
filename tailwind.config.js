/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './resources/**/*.blade.php',
    './resources/**/*.js',
    './resources/**/*.ts',
    './resources/**/*.vue',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // HTTP Method colors as per requirements 4.4
        http: {
          get: {
            DEFAULT: '#22c55e', // green-500
            light: '#86efac',  // green-300
            dark: '#166534',   // green-800
          },
          post: {
            DEFAULT: '#3b82f6', // blue-500
            light: '#93c5fd',  // blue-300
            dark: '#1e40af',   // blue-800
          },
          put: {
            DEFAULT: '#f97316', // orange-500
            light: '#fdba74',  // orange-300
            dark: '#9a3412',   // orange-800
          },
          patch: {
            DEFAULT: '#eab308', // yellow-500
            light: '#fde047',  // yellow-300
            dark: '#854d0e',   // yellow-800
          },
          delete: {
            DEFAULT: '#ef4444', // red-500
            light: '#fca5a5',  // red-300
            dark: '#991b1b',   // red-800
          },
          head: {
            DEFAULT: '#8b5cf6', // violet-500
            light: '#c4b5fd',  // violet-300
            dark: '#5b21b6',   // violet-800
          },
          options: {
            DEFAULT: '#6b7280', // gray-500
            light: '#d1d5db',  // gray-300
            dark: '#374151',   // gray-700
          },
        },
        // Custom theme colors
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        // Dark mode background colors
        dark: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'pulse-highlight': 'pulseHighlight 2s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        pulseHighlight: {
          '0%': { backgroundColor: 'rgba(59, 130, 246, 0.3)' },
          '100%': { backgroundColor: 'transparent' },
        },
      },
    },
  },
  plugins: [],
};
