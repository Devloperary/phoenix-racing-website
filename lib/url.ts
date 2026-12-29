// The site's public address, used for the sitemap and link previews: SITE_URL when set, else the project's main domain
// on Vercel (which follows a custom domain by itself), else the address the site has now.
const onVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = process.env.SITE_URL || (onVercel ? `https://${onVercel}` : "https://phoenix-racing-website.vercel.app");
