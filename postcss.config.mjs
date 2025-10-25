/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    // Use the separate Tailwind PostCSS integration package
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}

export default config;

