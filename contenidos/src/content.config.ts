import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import redes from './data/redes.json';

const red = z.enum(Object.keys(redes) as [keyof typeof redes, ...(keyof typeof redes)[]]);

// Un canal nuevo es un archivo más en src/content/canales.
const canales = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/canales' }),
  schema: ({ image }) =>
    z.object({
      orden: z.number(),
      nombre: z.string(),
      // La parte entre asteriscos sale en el color de acento: "Abelo*Dev*".
      titulo: z.string(),
      lema: z.string(),
      estilo: z.enum(['pixel', 'calcomania', 'recorte']),
      colores: z.object({
        fondo: z.string(),
        texto: z.string(),
        boton: z.string(),
        textoBoton: z.string(),
        partes: z.string(),
      }),
      redes: z.partialRecord(red, z.url()),
      dibujo: image().optional(),
      textoDibujo: z.string().optional(),
    }),
});

// Un video nuevo es un archivo más en src/content/videos. Solo entran
// los que ya están en YouTube, con su id. `archivo` queda para los cinco de antes de esa regla.
const videos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/videos' }),
  schema: ({ image }) =>
    z
      .object({
        canal: reference('canales'),
        numero: z.number().default(0),
        titulo: z.string(),
        fecha: z.coerce.date(),
        dura: z.string().regex(/^\d+:\d\d$/),
        portada: image(),
        youtube: z.string().regex(/^[\w-]{11}$/).optional(),
        archivo: z.string().regex(/^[\w-]+\.mp4$/).optional(),
        enlaces: z.partialRecord(red, z.url()).default({}),
        partes: z.array(z.tuple([z.number(), z.string()])).default([]),
        nota: z.string().optional(),
      })
      .refine((v) => v.youtube || v.archivo, 'Falta youtube o archivo'),
});

// Una demo es un archivo aquí y su carpeta en public/jugar, que se copia tal cual.
const demos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/demos' }),
  schema: ({ image }) =>
    z.object({
      orden: z.number(),
      titulo: z.string(),
      resumen: z.string(),
      datos: z.array(z.string()),
      aviso: z.string(),
      carpeta: z.string().regex(/^[\w-]+$/),
      boton: z.string().default('Jugar la demo'),
      // Cierra con la invitación a pedir una para un negocio.
      negocio: z.boolean().default(true),
      // La primera es la portada. Todas en vertical y del mismo tamaño.
      vinetas: z.array(z.object({ foto: image(), texto: z.string() })).min(1).max(3),
    }),
});

export const collections = { canales, videos, demos };
