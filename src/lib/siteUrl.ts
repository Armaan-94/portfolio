/**
 * The canonical origin for metadata, robots.txt and the sitemap.
 *
 * This was once hard-coded to a hostname that returns 404, so every social
 * preview pointed at a dead image. Vercel sets VERCEL_PROJECT_PRODUCTION_URL to
 * the project's production domain, and to a custom domain once one is attached,
 * so reading it means this cannot drift again. The literal is only the local
 * fallback.
 */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
