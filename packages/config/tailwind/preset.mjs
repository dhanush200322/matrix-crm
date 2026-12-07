export default {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          deep: 'var(--matrix-brand-deep)',
          primary: 'var(--matrix-primary)',
          accent: 'var(--matrix-accent)',
          mint: 'var(--matrix-mint)',
          soft: 'var(--matrix-soft)',
          pale: 'var(--matrix-pale)',
        },
        surface: {
          DEFAULT: 'var(--matrix-surface)',
          elevated: 'var(--matrix-surface-elevated)',
          canvas: 'var(--matrix-background)',
        },
        content: {
          primary: 'var(--matrix-text)',
          secondary: 'var(--matrix-muted)',
        },
        line: {
          DEFAULT: 'var(--matrix-border)',
        },
        matrix: {
          deepTeal: 'var(--matrix-brand-deep)',
          primary: 'var(--matrix-primary)',
          accent: 'var(--matrix-accent)',
          mint: 'var(--matrix-mint)',
          soft: 'var(--matrix-soft)',
          pale: 'var(--matrix-pale)',
          background: 'var(--matrix-background)',
          surface: 'var(--matrix-surface)',
          elevated: 'var(--matrix-surface-elevated)',
          text: 'var(--matrix-text)',
          muted: 'var(--matrix-muted)',
          border: 'var(--matrix-border)',
        },
      },
    },
  },
};
