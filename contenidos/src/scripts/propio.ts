// Botones para brincar de parte en los videos que viven en este sitio.
const v = document.querySelector<HTMLVideoElement>('#propio')!;
const aviso = document.getElementById('aviso')!;
const brinca = document.getElementById('brinca');
const botones = [...document.querySelectorAll<HTMLButtonElement>('.partes button')];

const marca = (k: number) => botones.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
const enParte = () => botones.findLastIndex((b) => v.currentTime + 0.05 >= Number(b.dataset.seg));

if (brinca) brinca.hidden = false;
v.addEventListener('timeupdate', () => marca(v.paused && !v.currentTime ? -1 : enParte()));
v.addEventListener('playing', () => (aviso.textContent = ''));
v.addEventListener('error', () => {
  if (brinca) brinca.hidden = true;
  aviso.textContent = 'No se pudo abrir el video. Vuelve a cargar la página.';
});

botones.forEach((b, i) =>
  b.addEventListener('click', () => {
    v.currentTime = Number(b.dataset.seg);
    // Si el navegador no lo deja arrancar solo, ya quedó en esa parte.
    v.play().catch(() => {
      if (!v.error) aviso.textContent = `Listo en ${b.querySelector('b')!.textContent}. Dale play.`;
    });
    marca(i);
    if (innerWidth < 821) v.scrollIntoView({ block: 'center' });
  }),
);

export {};
