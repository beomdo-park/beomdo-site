import type { APIRoute } from 'astro';

export const prerender = true;

// Built from the configured site URL so the Sitemap line follows a domain change.
// Cloudflare's managed robots.txt adds its content-signal comments in front of this file.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
