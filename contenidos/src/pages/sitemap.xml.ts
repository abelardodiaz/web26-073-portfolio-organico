import type { APIRoute } from 'astro';
import { traeCanales, traeDemos, traeVideos } from '../lib';

export const GET: APIRoute = async ({ site }) => {
  const rutas = [
    '/',
    ...(await traeCanales()).map((c) => `/canales/${c.id}/`),
    ...(await traeVideos()).map((v) => `/videos/${v.id}/`),
    ...(await traeDemos()).map((d) => `/demos/${d.id}/`),
  ];
  const cuerpo = rutas.map((r) => `<url><loc>${new URL(r, site)}</loc></url>`).join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${cuerpo}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
