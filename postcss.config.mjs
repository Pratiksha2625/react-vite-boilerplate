/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {}, // ✅ Tailwind v4 PostCSS plugin
    autoprefixer: {},
  },
}

export default config
