# contenidos.abelardodiaz.dev

Sitio estático en Astro que junta los videos de los tres canales. No usa servidor ni variables de entorno: `pnpm build` deja todo en `dist/` y eso se sube tal cual a cualquier hosting.

```sh
pnpm install
pnpm dev
pnpm build
```

## Agregar un video

1. Pon la portada en `src/content/videos/portadas/`: 9:16 y 720 px de ancho, o 16:9 y 1280 px si el video es acostado. De ahí sale la forma del reproductor y de la tarjeta.
2. Crea `src/content/videos/nombre-del-video.md`. Ese nombre queda en la dirección, así que ya no lo cambies.

```yaml
---
canal: checale-bro
numero: 6
titulo: "El título"
fecha: 2026-12-26
dura: "1:12"
portada: ./portadas/archivo.webp
youtube: ID_DE_11_LETRAS
enlaces:
  facebook: https://www.facebook.com/reel/123/
partes:
  - [0, "El gancho"]
  - [12.5, "Lo que sigue"]
nota: "Fuentes o avisos, si hay."
---

De qué trata, en dos o tres frases.
```

- Lleva `youtube` o `archivo`; sin ninguno de los dos el sitio no se construye. Pon el de YouTube ya que el video sea público.
- `enlaces`, `partes` y `nota` son opcionales. La red que no tenga liga no sale.
- En la portada del sitio salen los 8 más nuevos de cada canal (uno acostado cuenta como dos). Los demás, en la página del canal.

## Un video que todavía no está en YouTube

Lo normal es esperar a que esté en YouTube y poner su liga. Esto es para la excepción.

1. Saca una copia ligera, de unos 10 MB. Lo que entra a git se queda en su historial, aunque luego lo borres.

```sh
ffmpeg -i original.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slower -crf 28 \
  -profile:v high -pix_fmt yuv420p -g 60 -c:a aac -b:a 128k -movflags +faststart nombre.mp4
```

2. Ponla en `public/archivos/` y en el `.md` usa `archivo: nombre.mp4` en lugar de `youtube`.
3. Cuando lo subas a YouTube, cambia `archivo` por `youtube` y borra el `.mp4`. La dirección de la página no cambia.

## Agregar una demo interactiva

1. Copia la carpeta de la demo, con su `index.html` y rutas relativas, a `public/jugar/nombre-de-la-demo/`. Sale tal cual, así que antes revisa que no traiga datos privados y agrega un `LICENCIAS.txt`.
2. Crea `src/content/demos/nombre-de-la-demo.md` con título, resumen, datos, aviso, `carpeta` y de una a tres viñetas verticales del mismo tamaño. `boton` cambia el texto del botón, y `negocio: false` quita la invitación del final.

La demo se baja hasta que alguien toca su botón. `src/scripts/demo.ts` la abre encima de la página y al salir la quita del todo.

## Agregar un canal

Un archivo más en `src/content/canales/`: nombre, lema, colores, redes y uno de los tres estilos (`pixel`, `calcomania`, `recorte`). Lo que va entre asteriscos en `titulo` sale en el color de acento.

## Agregar una red

- Instagram ya está listo. Solo ponle la liga al canal, en `redes`.
- Para otra, agrega su nombre y color en `src/data/redes.json` y su trazo en `src/data/iconos.json`.

Los iconos van con su color oficial, sin contorno ni efectos, porque así lo piden las marcas. Lo que cambia con cada canal es la plaquita blanca y el botón.

## Reproductor

`src/scripts/propio.ts` es para los videos con `archivo`: usa el reproductor del navegador y sus botones sí arrancan el video.

`src/scripts/reproductor.ts` usa el reproductor de YouTube. La vista cuenta cuando la persona le da play ahí, por eso los botones de partes no arrancan el video solos la primera vez. Si YouTube no abre, queda la portada con su liga.

No pongas un encabezado `Referrer-Policy: no-referrer`: YouTube necesita saber de qué sitio viene. Si usas una política de seguridad de contenido, permite `www.youtube.com` en `script-src` y `frame-src`.

## Buscadores

`src/data/sitio.json` tiene `indexar`. Con `false`, el sitio les pide a los buscadores que no lo muestren.
