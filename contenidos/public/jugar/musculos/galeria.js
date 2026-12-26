/* Portada: mapa, ficha y lista. Cada lámina llega de su propio archivo en window.LAMINAS. */
(() => {
const { cuerpo, FRENTE, ATRAS } = window.CUERPO, DIBUJOS = window.LAMINAS;
// En el orden de la lista. e = etiqueta en el mapa: vista, sitio (x en %, y) y guía hasta el músculo, en unidades del cuerpo
const DATOS = {
  biceps: { nombre: 'Bíceps', latin: 'Musculus biceps brachii', hace: 'Dobla el codo.', otra: ['biceps-triceps', 'Verlo con el tríceps'], e: { v: 'frente', x: 0, y: 104, g: [[-238, 142], [-238, 190], [-116, 244]] } },
  triceps: { nombre: 'Tríceps', latin: 'Musculus triceps brachii', hace: 'Estira el codo.', otra: ['biceps-triceps', 'Verlo con el bíceps'], e: { v: 'atras', x: 0, y: 104, g: [[-238, 142], [-238, 190], [-118, 246]] } },
  'biceps-triceps': { nombre: 'Bíceps y tríceps juntos', hace: 'Uno trabaja y el otro se relaja.' },
  cuadriceps: { nombre: 'Cuádriceps', latin: 'Musculus quadriceps femoris', hace: 'Estira la rodilla.', e: { v: 'frente', x: 67.8, y: 560, g: [[102, 560], [88, 560], [62, 500]] } }
};
const PRONTO = 'Todavía no tiene lámina.';
const GRIS = { trapecio: 'Trapecio', ecom: 'Esternocleido­mastoideo', pectoral: 'Pectoral mayor', serrato: 'Serrato anterior', oblicuos: 'Oblicuo externo', abdomen: 'Recto del abdomen', aductores: 'Aductores', sartorio: 'Sartorio', tensor: 'Tensor de la fascia lata', tibial: 'Tibial anterior', antebrazo: 'Músculos del antebrazo', hombro: 'Deltoides', gluteomedio: 'Glúteo medio', dorsal: 'Dorsal ancho', escapula: 'Infraespinoso y redondos', isquios: 'Isquiotibiales', gluteo: 'Glúteo mayor', pantorrilla: 'Gastrocnemio', soleo: 'Sóleo', fascia: ['Fascia toracolumbar', 'No es un músculo: es un tejido que cubre los músculos de la espalda baja.'] };
const $ = i => document.getElementById(i), CAJA = [-290, -16, 580, 822];
const guia = p => ['var(--fondo)" stroke-width="7', 'var(--texto)" stroke-width="2.4'].map(s => `<polyline points="${p}" fill="none" stroke="${s}" stroke-linejoin="round" stroke-linecap="round"/>`).join('') + `<circle cx="${p[p.length - 1][0]}" cy="${p[p.length - 1][1]}" r="5" fill="var(--texto)" stroke="var(--fondo)" stroke-width="1.5"/>`;
$('mapa').innerHTML = ['frente', 'atras'].map(v => {
  const e = Object.entries(DATOS).filter(([, x]) => x.e && x.e.v === v);
  return `<figure class="vista" id="v-${v}"${v === 'atras' ? ' data-off' : ''}><svg viewBox="${CAJA.join(' ')}" aria-hidden="true">${cuerpo(v)}<g pointer-events="none">${e.map(([, x]) => guia(x.e.g)).join('')}</g></svg>${e.map(([k, x]) => `<button type="button" class="rot" data-k="${k}" aria-pressed="false" style="left:${x.e.x}%;top:${((x.e.y - CAJA[1]) / CAJA[3] * 100).toFixed(2)}%">${x.nombre}</button>`).join('')}<figcaption>${v === 'frente' ? 'Frente' : 'Espalda'}</figcaption></figure>`;
}).join('');

// ---- Miniaturas: el dibujo de la lámina con su mismo movimiento ----
const vivas = new Set(), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let serie = 0;
const mira = new IntersectionObserver(x => x.forEach(i => { for (const w of vivas) if (w.svg === i.target) w.visto = i.isIntersecting; }));
function miniatura(caja, k) {
  const M = DIBUJOS[k].mini, id = 'm' + ++serie + '-';
  // los id se vuelven únicos para que los recortes de una no caigan en otra
  caja.innerHTML = `<svg viewBox="${M.vb}" aria-hidden="true">${M.marco().replace(/ id="([\w-]+)"/g, ` id="${id}$1"`).replace(/url\(#([\w-]+)\)/g, `url(#${id}$1)`)}</svg>`;
  const svg = caja.firstChild, w = { svg, visto: true, mueve: M.prepara(svg) };
  vivas.add(w); mira.observe(svg); w.mueve(1.9);
  return w;
}
// acercamiento al mapa para lo que no tiene lámina
function cerca(k) {
  const v = FRENTE.some(q => q.m === k) ? 'frente' : 'atras', p = (v === 'frente' ? FRENTE : ATRAS).filter(q => q.m === k).flatMap(q => q.p);
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const h = Math.max(150, (Math.max(...ys) - Math.min(...ys)) * 1.35, (Math.max(...xs) - Math.min(...xs)) * 2), a = h * 330 / 520;
  return `<svg viewBox="${-cx - a / 2} ${cy - h / 2} ${a} ${h}" aria-hidden="true">${cuerpo(v)}</svg>`;
}

// ---- Elegir en el mapa ----
let enFicha = null, elegido = null;
function voltea(v) { for (const x of ['frente', 'atras']) { $('b-' + x).setAttribute('aria-pressed', x === v); $('v-' + x).toggleAttribute('data-off', x !== v); } }
function marca(raiz, k) { raiz.querySelectorAll('.m').forEach(e => e.classList.toggle('sel', e.dataset.k === k)); }
function elige(k) {
  elegido = k;
  if (enFicha) { vivas.delete(enFicha); mira.unobserve(enFicha.svg); enFicha = null; }
  document.querySelectorAll('.rot').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  marca($('mapa'), k);
  $('ficha').hidden = !k; document.body.classList.toggle('con-ficha', !!k);
  if (!k) return;
  const L = DATOS[k], G = [].concat(GRIS[k]);
  $('f-nombre').textContent = L ? L.nombre : G[0];
  $('f-latin').textContent = L ? L.latin : '';
  $('f-hace').textContent = L ? L.hace : G[1] || PRONTO;
  $('f-ver').hidden = !L; $('f-otra').hidden = !(L && L.otra);
  if (L && L.otra) $('f-otra').textContent = L.otra[1];
  if (L) enFicha = miniatura($('f-arte'), k); else { $('f-arte').innerHTML = cerca(k); marca($('f-arte'), k); }
}
$('mapa').onclick = e => { const x = e.target.closest('[data-k]'); if (x) elige(x.dataset.k); };
$('b-frente').onclick = () => voltea('frente');
$('b-atras').onclick = () => voltea('atras');
$('cerrar').onclick = () => elige(null);

// ---- Abrir una lámina y volver. No toca la dirección ni el historial del navegador ----
// Cada lámina vive en su propia raíz (shadow DOM): sus estilos y sus id no chocan con los demás.
const abiertas = {};
let regreso = null;
function abre(k, desde) {
  regreso = { y: scrollY, foco: desde };
  $('galeria').hidden = true; $('visor').hidden = false;
  for (const x in abiertas) abiertas[x].hidden = x !== k;
  if (!abiertas[k]) {
    const caja = abiertas[k] = document.createElement('div'), raiz = caja.attachShadow({ mode: 'open' });
    raiz.innerHTML = `<style>${DIBUJOS[k].css}</style>${DIBUJOS[k].html}`;
    $('hojas').append(caja);
    DIBUJOS[k].abre(raiz);
  }
  scrollTo(0, 0); $('volver').focus({ preventScroll: true });
}
function vuelve() {
  if ($('visor').hidden) return;
  $('visor').hidden = true; $('galeria').hidden = false;
  scrollTo(0, regreso.y); if (regreso.foco) regreso.foco.focus({ preventScroll: true });
}
$('volver').onclick = vuelve;
addEventListener('keydown', e => { if (e.key === 'Escape') vuelve(); });
$('f-ver').onclick = e => abre(elegido, e.currentTarget);
$('f-otra').onclick = e => abre(DATOS[elegido].otra[0], e.currentTarget);

$('cartas').innerHTML = Object.keys(DATOS).map(k => `<button type="button" class="carta" data-abre="${k}"><span class="arte"></span><b>${DATOS[k].nombre}</b><span class="q">${DATOS[k].hace}</span><u>Ver la lámina</u></button>`).join('');
document.querySelectorAll('[data-abre]').forEach(b => { miniatura(b.firstChild, b.dataset.abre); b.onclick = () => abre(b.dataset.abre, b); });

if (matchMedia('(min-width:640px)').matches) elige('biceps');
let reloj = 1.9, antes = 0;
function cuadro(ahora) {
  reloj += Math.min(.05, (ahora - antes) / 1000 || 0); antes = ahora;
  if ($('visor').hidden) for (const w of vivas) if (w.visto) w.mueve(reloj);
  requestAnimationFrame(cuadro);
}
if (!quieto) requestAnimationFrame(cuadro);
})();
