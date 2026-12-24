// Reproductor de YouTube con botones para brincar de parte.
//
// YouTube cuenta la vista cuando la persona le da play en su propio reproductor.
// Por eso, antes de empezar, un botón solo deja el video listo en esa parte.
// Ya que está corriendo, el botón sí brinca directo.
type Reproductor = {
  cueVideoById(o: { videoId: string; startSeconds: number }): void;
  seekTo(s: number, buscar: boolean): void;
  playVideo(): void;
  getCurrentTime(): number;
};

const pantalla = document.getElementById('pantalla')!;
const aviso = document.getElementById('aviso')!;
const brinca = document.getElementById('brinca');
const botones = [...document.querySelectorAll<HTMLButtonElement>('.partes button')];
const videoId = pantalla.dataset.youtube!;
const respaldo = pantalla.innerHTML;

let yt: Reproductor | undefined;
let empezo = false;
let corre = 0;
let fallo = false;

const marca = (k: number) => botones.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
const sigue = () => {
  const t = yt!.getCurrentTime() + 0.05;
  marca(botones.findLastIndex((b) => t >= Number(b.dataset.seg)));
};

// Si YouTube no deja verlo aquí, queda la portada con su liga.
const noSePudo = () => {
  if (fallo) return;
  fallo = true;
  clearInterval(corre);
  pantalla.innerHTML = respaldo;
  if (brinca) brinca.hidden = true;
  aviso.textContent = 'Aquí no se pudo abrir. Tócalo para verlo en YouTube.';
};

const lento = setTimeout(noSePudo, 12000);

const arranca = () => {
  const YT = (window as any).YT;
  new YT.Player('cine', {
    videoId,
    width: '100%',
    height: '100%',
    playerVars: { playsinline: 1, rel: 0, origin: location.origin },
    events: {
      onReady(e: { target: Reproductor }) {
        if (fallo) return;
        clearTimeout(lento);
        yt = e.target;
        if (brinca) brinca.hidden = false;
      },
      onStateChange({ data }: { data: number }) {
        if (fallo) return;
        clearInterval(corre);
        if (data === YT.PlayerState.PLAYING) {
          empezo = true;
          aviso.textContent = '';
          corre = window.setInterval(sigue, 250);
        }
      },
      onError: noSePudo,
    },
  });
};

botones.forEach((b, i) =>
  b.addEventListener('click', () => {
    if (!yt) return;
    const s = Number(b.dataset.seg);
    if (empezo) {
      yt.seekTo(s, true);
      yt.playVideo();
    } else {
      yt.cueVideoById({ videoId, startSeconds: s });
      aviso.textContent = `Listo en ${b.querySelector('b')!.textContent}. Dale play.`;
    }
    marca(i);
    if (innerWidth < 821) pantalla.scrollIntoView({ block: 'center' });
  }),
);

(window as any).onYouTubeIframeAPIReady = arranca;
const guion = document.createElement('script');
guion.src = 'https://www.youtube.com/iframe_api';
guion.onerror = noSePudo;
document.head.append(guion);

export {};
