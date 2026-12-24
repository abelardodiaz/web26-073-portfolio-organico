import type { APIRoute } from 'astro';
import sitio from '../data/sitio.json';

// Con indexar en false, el "noindex" va en cada página. Aquí no se bloquea nada,
// porque un buscador que no puede entrar tampoco alcanza a leer ese aviso.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n${sitio.indexar ? `\nSitemap: ${new URL('/sitemap.xml', site)}\n` : ''}`);
