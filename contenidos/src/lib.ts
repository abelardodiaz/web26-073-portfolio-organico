import { getCollection, type CollectionEntry } from 'astro:content';

export type Canal = CollectionEntry<'canales'>;
export type Video = CollectionEntry<'videos'>;
export type Demo = CollectionEntry<'demos'>;

export const traeCanales = async () =>
  (await getCollection('canales')).sort((a, b) => a.data.orden - b.data.orden);

export const traeVideos = async () =>
  (await getCollection('videos')).sort(
    (a, b) => b.data.fecha.getTime() - a.data.fecha.getTime() || b.data.numero - a.data.numero,
  );

export const traeDemos = async () =>
  (await getCollection('demos')).sort((a, b) => a.data.orden - b.data.orden);

export const tema = ({ data: { colores: c } }: Canal) =>
  `--fondo:${c.fondo};--texto:${c.texto};--boton:${c.boton};--texto-boton:${c.textoBoton};--partes:${c.partes}`;

// La forma del video sale de su portada: si es más ancha que alta, va acostado y ocupa dos lugares.
export const acostado = ({ data: { portada } }: Video) => portada.width > portada.height;

export const caben = (videos: Video[], lugares: number) =>
  videos.filter((v) => (lugares -= acostado(v) ? 2 : 1) >= 0);

export const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export const fechaLarga = (f: Date) =>
  f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
