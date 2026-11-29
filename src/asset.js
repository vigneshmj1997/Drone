/**
 * URL for a file in /public that works under any deploy base path
 * (e.g. GitHub Pages serves the site from /<repo>/, not from /).
 */
export const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
