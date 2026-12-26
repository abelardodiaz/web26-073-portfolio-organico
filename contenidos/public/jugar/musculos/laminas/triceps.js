/* Lámina "triceps". La genera arma.js a partir de su carpeta; los cambios se hacen allá. */
(() => {
/* ARTE: funciones puras. Entra un ángulo, sale el dibujo. Unidades: 1 cm ≈ 6.8 u.
   Vista de la lámina: brazo derecho desde atrás y girado unos 45° hacia su lado externo.
   La línea media del cuerpo queda a la izquierda; lo externo y el frente, a la derecha. */
const n = v => Math.round(v * 10) / 10;
const mix = (a, b, t) => a + (b - a) * t;
const mix2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const suave = t => t * t * (3 - 2 * t);
const acota = (v, a, b) => Math.min(b, Math.max(a, v));
// curva suave que pasa por todos los puntos (Catmull-Rom a Bézier)
function curva(p, cerrada, k = 1 / 6) {
  const m = p.length, q = i => cerrada ? p[(i + m) % m] : p[acota(i, 0, m - 1)];
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < (cerrada ? m : m - 1); i++) {
    const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2);
    d += `C${n(b[0] + (c[0] - a[0]) * k)} ${n(b[1] + (c[1] - a[1]) * k)} ${n(c[0] - (e[0] - b[0]) * k)} ${n(c[1] - (e[1] - b[1]) * k)} ${n(c[0])} ${n(c[1])}`;
  }
  return d + (cerrada ? 'Z' : '');
}
const cubica = (a, b, c, d, t) => [0, 1].map(i => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i]);
const azar = (i, s) => Math.abs(Math.sin(i * 12.9898 + s) * 43758.5453) % 1;

// Ángulo del codo: [doblado, estirado]. El tríceps lo lleva del primero al segundo.
const ANG = [100, 5];
// Un punto del antebrazo: [hacia el frente, hacia la mano, hacia afuera], medido desde el codo.
// Primero gira en el codo y luego se proyecta: c y s dicen cuánto se ve del frente y de lo externo.
const OBLICUA = { c: .72, s: .69, codo: [8, 205] }, PERFIL = { c: 1, s: 0, codo: [0, 205] };
function gira([z, y, x = 0], g, v) {
  const r = g * Math.PI / 180, s = Math.sin(r), c = Math.cos(r);
  return [v.codo[0] + (z * c + y * s) * v.c + x * v.s, v.codo[1] - z * s + y * c];
}
// Tubo: contorno de un hueso o segmento a partir de puntos [x, y, radio]
function tubo(p) {
  const izq = [], der = [], m = p.length;
  const dir = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  p.forEach(([x, y, r], i) => { const [u, w] = dir(i); izq.push([x + w * r, y - u * r]); der.unshift([x - w * r, y + u * r]); });
  const punta = (i, s) => { const [u, w] = dir(i), [x, y, r] = p[i]; return [.75, 1, .75].map((k, j) => { const l = (j - 1) * r * .62 * -s; return [x + u * r * k * s + w * l, y + w * r * k * s - u * l]; }); };
  return curva([...punta(0, -1), ...izq, ...punta(m - 1, 1), ...der], true);
}
const tuboEn = (p, g, v) => tubo(p.map(q => [...gira(q, g, v), q[3]]));

// Cabeza penada: las fibras van del origen (a0 borde externo, a1 borde interno) al canto del tendón (t0 abajo, t1 arriba)
function penada({ a0, a1, t0, t1, b0, b1, fibras, semilla }) {
  const en = (s, t) => {
    const A = mix2(a0, a1, s), T = mix2(t0, t1, s), L = Math.hypot(T[0] - A[0], T[1] - A[1]), b = mix(b0, b1, s ** .8);
    return cubica(A, [A[0] + b * .9, A[1] + L * .28], [T[0] + b * 1.1, T[1] - L * .34], T, t);
  };
  const lado = (s, a, b, k = 9) => Array.from({ length: k + 1 }, (_, i) => en(s, mix(a, b, i / k)));
  const canto = (t, a, b, k = 4) => Array.from({ length: k - 1 }, (_, i) => en(mix(a, b, (i + 1) / k), t));
  const franja = (s0, s1, a, b) => { const p = [], q = []; for (let j = 0; j <= 8; j++) { const t = mix(a, b, j / 8), h = Math.sin(Math.PI * j / 8) * (s1 - s0) / 2, m = (s0 + s1) / 2; p.push(en(m - h, t)); q.unshift(en(m + h, t)); } return curva(p.concat(q), true); };
  let hilos = '';
  for (let i = 1; i < fibras; i++) { const z = azar(i, semilla); hilos += curva(lado(i / fibras, .06 + .1 * z, .99 - .1 * ((z * 7) % 1), 6)); }
  return {
    forma: curva([...lado(0, 0, 1), ...canto(1, 0, 1), ...lado(1, 1, 0), ...canto(0, 1, 0, 3)], true),
    hilos, luz: franja(.12, .42, .12, .78), sombra: curva([...lado(.72, .04, .97), ...lado(1, .97, .04)], true),
    punta: curva([...lado(0, 0, .1, 2), en(.3, .15), en(.5, .2), en(.7, .15), ...lado(1, .1, 0, 2)], true), en
  };
}
// Vientre de dos bordes para la cabeza medial: ancho abajo, afilado arriba
function vientre(A, B, ancho, f, fibras, semilla) {
  const borde = (t, s) => { const p = Math.sin(Math.PI * t ** 1.9) ** .8, w = 5 + (ancho - 5) * Math.max(0, p || 0), e = mix2(A, B, t); return [e[0] + w * (s - 1 + mix(.5, f, Math.min(1, p * 1.3 || 0))), e[1]]; };
  const T = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1], N = fibras; let hilos = '';
  // las fibras bajan del hueso hacia el centro, donde está el tendón
  for (let i = 1; i < N; i++) { const s = i / N, z = azar(i, semilla), p = []; for (let j = 0; j <= 6; j++) { const t = mix(.1 + .14 * z, .97, j / 6); p.push(borde(t, mix(s, .5 + (s - .5) * .8, j / 6))); } hilos += curva(p); }
  return { en: borde, forma: curva([...T.map(t => borde(t, 0)), ...T.map(t => borde(1 - t, 1))], true), hilos, sombra: curva([...T.map(t => borde(t, .7)), ...T.map(t => borde(1 - t, 1))], true), luz: curva([.35, .5, .65, .8].map(t => borde(t, .16)).concat([.8, .65, .5, .35].map(t => borde(t, .36))), true) };
}

// Dónde queda el tendón en el olécranon (gira con el cúbito)
const INSERCION = [-16, -13, -4];
const REPOSO = gira(INSERCION, ANG[0], OBLICUA)[1];
// Todo lo que cambia con el ángulo. El tendón no se estira: viaja completo con el olécranon.
function triceps(g, vista) {
  const [ix, iy] = gira(INSERCION, g, vista), corre = REPOSO - iy;       // corre: cuánto subió el tendón
  const gordo = (1 + corre / 105) ** 2.5, perfil = vista === PERFIL;
  const larga = penada(perfil
    ? { a0: [-27, 34], a1: [-19, 30], t0: [ix - 3, iy - 40], t1: [ix + 1, iy - 104], b0: -17 * gordo, b1: -4, fibras: 6, semilla: 3 }
    : { a0: [-33, 27], a1: [-24, 25], t0: [ix - 7.8, iy - 43], t1: [ix - .5, iy - 100], b0: -15.5 * gordo, b1: 3, fibras: 13, semilla: 3 });
  const lateral = penada(perfil
    ? { a0: [10, 62], a1: [-8, 34], t0: [ix + 7, iy - 46], t1: [ix + 1, iy - 104], b0: 9 * gordo, b1: -2, fibras: 6, semilla: 8 }
    : { a0: [23, 60], a1: [7, 33], t0: [ix + 8, iy - 57], t1: [ix + 1, iy - 100], b0: 12.5 * gordo, b1: 5, fibras: 13, semilla: 8 });
  const medial = perfil ? null : vientre([5, 80], [ix + .5, iy - 5], 40 * gordo ** .4, .5, 13, 5);
  const T = [[-100, 1.2], [-88, 4], [-70, 6.6], [-50, 8], [-34, 8], [-18, 7.8], [-6, 8.2], [2, 7]];
  const tendon = curva([...T.map(([y, w]) => [ix - w, iy + y]), [ix, iy + 5], ...T.slice().reverse().map(([y, w]) => [ix + w, iy + y])], true);
  const vetas = [-.5, 0, .5].map(k => curva([-78 + Math.abs(k) * 30, -52, -30, -6].map(y => [ix + k * 8, iy + y]))).join('');
  return { larga, lateral, medial, tendon, vetas, ix, iy, corre };
}

// ---- Huesos de la lámina (centro del hombro en 0,0) ----
const HUESO = {
  humero: curva([[-4, -22], [7, -22], [17, -19], [25, -11], [28, 0], [26, 14], [21, 30], [18, 50], [17, 90], [17, 130], [19, 158], [25, 180], [30, 192], [29, 203], [21, 213], [9, 212], [-4, 216], [-13, 212], [-15, 203], [-23, 198], [-24, 189], [-13, 175], [-4, 155], [-1, 130], [-1, 90], [-3, 52], [-9, 30], [-18, 19], [-26, 6], [-27, -6], [-21, -16], [-13, -21]], true),
  escapula: curva([[-29, -17], [-26, 0], [-29, 16], [-34, 24], [-41, 40], [-53, 72], [-65, 104], [-74, 121], [-83, 116], [-90, 80], [-96, 30], [-98, -8], [-94, -36], [-84, -47], [-66, -39], [-46, -30], [-38, -31], [-33, -26]], true),
  espina: curva([[-98, -5], [-84, -14], [-60, -23], [-36, -35], [-14, -46], [8, -47], [25, -39], [31, -28], [25, -23], [10, -30], [-8, -33], [-26, -25], [-44, -13], [-70, -4], [-92, 4]], true),
  clavicula: curva([[20, -36], [18, -46], [2, -55], [-16, -64], [-28, -68], [-34, -62], [-30, -55], [-14, -50], [2, -42]], true),
  origenLateral: curva([[1, 36], [6, 32], [11, 36], [17, 54], [18.5, 76], [18, 96], [14, 96], [11, 78], [6, 56]], true),
  origenMedial: curva([[2, 74], [7, 82], [13, 100], [17, 116], [17, 135], [18, 152], [21, 166], [14, 174], [4, 176], [-6, 173], [-7, 164], [-2, 148], [-1, 130], [-1, 100], [-1, 82]], true)
};
const CUBITO = [[-13, -15, -4, 8], [-12, -7, -4, 9.6], [-9, 5, -4, 10], [-7, 18, -4, 8.6], [-7, 34, -4, 6.4], [-8, 70, -4, 5.4], [-10, 110, -4, 5], [-11, 142, -4, 4.8], [-12, 158, -4, 6], [-12, 165, -4, 5.4]];
const RADIO = [[5, 14, 15, 8], [5, 20, 15, 8.2], [6, 28, 14, 5.4], [7, 42, 12, 6.4], [10, 72, 10, 5.4], [15, 112, 6, 6], [18, 145, 3, 7.6], [18, 158, 3, 9], [17, 166, 3, 8]];
const VERDE = [[-15, -20, -4, 6], [-16, -13, -4, 7.6], [-16, -5, -4, 6]];
const PIELANTE = [[-3, -8, 2, 24], [0, 10, 3, 26], [2, 40, 4, 28], [3, 72, 4, 26], [3, 110, 2, 21], [3, 145, 0, 17], [3, 165, 0, 16], [3, 178, 0, 17]];
// puño visto por el dorso: [hacia el pulgar, hacia los nudillos]
const PUNO = {
  pulgar: [[14, 176], [25, 183], [32, 195], [34, 208], [29, 217], [21, 214], [18, 200]],
  mano: [[-14, 166], [-18, 180], [-23, 194], [-25, 209], [-22, 222], [-15, 230], [-7, 230], [-1, 233], [6, 232], [12, 233], [19, 229], [24, 220], [25, 206], [22, 190], [17, 176], [15, 166]],
  lineas: [[[-23, 212], [-17, 206], [-12, 211]], [[-12, 211], [-6, 205], [0, 210]], [[0, 210], [6, 205], [12, 210]], [[12, 210], [18, 206], [24, 212]], [[-12, 212], [-11, 221], [-11, 229]], [[0, 211], [0, 221], [0, 231]], [[12, 211], [12, 221], [12.5, 231]]]
};
const VPUNO = { c: .84, s: 0, codo: [10, 205] };

const trazo = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"';
const hueso = (d, id, dx = -5, dy = 0, w = 1.4) => `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="var(--hueso)"/><g clip-path="url(#${id})"><path d="${d}" fill="none" stroke="var(--hueso2)" stroke-width="9" transform="translate(${dx} ${dy})"/></g><path d="${d}" fill="none" ${trazo} stroke-width="${w}"/>`;
const huesoVivo = (k, id, dx, dy) => `<clipPath id="${id}"><path data-m="${k}"/></clipPath><path data-m="${k}" fill="var(--hueso)"/><g clip-path="url(#${id})"><path data-m="${k}" fill="none" stroke="var(--hueso2)" stroke-width="7" transform="translate(${dx} ${dy})"/></g><path data-m="${k}" fill="none" ${trazo} stroke-width="1.4"/>`;
const vientreMarco = (k, col, w, hilo) => `<path data-m="${k}" fill="var(--${col})" ${trazo} stroke-width="${w}"/><path data-m="${k}S" fill="var(--rojo3)" opacity=".3"/><path data-m="${k}L" fill="var(--luz)" opacity=".4"/>${hilo ? `<path data-m="${k}H" fill="none" stroke="var(--fibra)" stroke-width=".8" stroke-linecap="round" opacity=".75"/>` : ''}`;

function laminaPrincipal() {
  return `<g transform="translate(178 142)">
<defs><linearGradient id="desv" gradientUnits="userSpaceOnUse" x1="0" y1="-24" x2="0" y2="46"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="mpiel" maskUnits="userSpaceOnUse" x="-180" y="-140" width="420" height="600"><rect x="-180" y="-140" width="420" height="600" fill="url(#desv)"/></mask></defs>
<g mask="url(#mpiel)" fill="var(--piel)" stroke="var(--piel2)" stroke-width="2.8"><path data-m="piel"/><path data-m="pielAnte"/></g><g fill="var(--piel)"><path data-m="pielAnte"/></g><g mask="url(#mpiel)" fill="var(--piel)"><path data-m="piel"/></g>
${hueso(HUESO.clavicula, 'h1', 0, 6)}${hueso(HUESO.escapula, 'h2', 5, 0)}<path d="M-40 34C-52 62 -66 92 -76 110M-92 10C-90 40 -88 70 -84 98" fill="none" stroke="var(--hueso3)" stroke-width="1.2" stroke-linecap="round"/>
${huesoVivo('radio', 'h3', -3, 3)}
${hueso(HUESO.humero, 'h4', -5, 1)}<path d="M4 -21C12 -12 8 2 -2 12C-8 18 -14 19 -18 19M22 14C16 20 12 22 8 22" fill="none" stroke="var(--hueso3)" stroke-width="1.2" stroke-linecap="round"/><path d="M0 63C5 71 12 86 16 105" fill="none" stroke="var(--hueso3)" stroke-width="4" stroke-linecap="round"/><path d="M-8 190C-6 180 8 180 11 190C10 200 -5 201 -8 190Z" fill="var(--hueso2)" stroke="var(--hueso3)" stroke-width="1.2"/>
${hueso(HUESO.espina, 'h5', -2, 6)}
<path d="${curva([[-28, 13], [-24, 19], [-22, 28], [-27, 33], [-35, 32], [-38, 25], [-33, 18]], true)}" fill="var(--azul)" ${trazo} stroke-width="1"/>
<path d="${HUESO.origenLateral}" fill="var(--azul)" ${trazo} stroke-width="1"/>
<path d="${HUESO.origenMedial}" fill="var(--azul)" stroke="var(--tinta)" stroke-width="1"/>
${huesoVivo('cubito', 'h6', -2, 3)}<path data-m="verde" fill="var(--verde)" ${trazo} stroke-width="1"/>
<g id="medial">${vientreMarco('medial', 'rojo2', 1.5, true)}</g>
<g class="encima">${vientreMarco('larga', 'rojo', 1.5, true)}<path data-m="largaA" fill="var(--tendon)" ${trazo} stroke-width="1"/>${vientreMarco('lateral', 'rojo', 1.5, true)}</g>
<clipPath id="tapa"><path data-m="larga"/><path data-m="lateral"/></clipPath><path data-m="medial" class="oculta" clip-path="url(#tapa)" fill="none" stroke="var(--tendon)" stroke-width="1.6" stroke-dasharray="1.5 5" stroke-linecap="round"/>
<path data-m="tendon" fill="var(--tendon)" ${trazo} stroke-width="1.4"/><path data-m="vetas" fill="none" stroke="var(--tendon2)" stroke-width="1" stroke-linecap="round"/>
<path data-m="manoP" fill="var(--piel)" stroke="var(--piel3)" stroke-width="1.5"/><path data-m="mano" fill="var(--piel)"/><path data-m="manoB" fill="none" stroke="var(--piel3)" stroke-width="1.5" stroke-linecap="round"/><path data-m="manoL" fill="none" stroke="var(--piel3)" stroke-width="1.4" stroke-linecap="round"/>
</g>`;
}
function valores(g) {
  const v = OBLICUA, t = triceps(g, v), c = (ANG[0] - g) / (ANG[0] - ANG[1]), d = {};
  for (const k of ['larga', 'lateral', 'medial']) Object.assign(d, { [k]: t[k].forma, [k + 'S']: t[k].sombra, [k + 'L']: t[k].luz, [k + 'H']: t[k].hilos });
  d.largaA = t.larga.punta; d.tendon = t.tendon; d.vetas = t.vetas;
  d.cubito = tuboEn(CUBITO, g, v); d.radio = tuboEn(RADIO, g, v); d.verde = tuboEn(VERDE, g, v); d.pielAnte = tuboEn(PIELANTE, g, v);
  const m = (p, cerrada) => curva(p.map(q => gira(q, g, VPUNO)), cerrada);
  d.manoP = m(PUNO.pulgar, true); d.mano = m(PUNO.mano, true); d.manoB = m(PUNO.mano); d.manoL = PUNO.lineas.map(l => m(l)).join('');
  // piel del brazo: atrás sigue al músculo; al frente abulta el bíceps cuando el codo está doblado
  const at = [.15, .35, .55, .75, .92].map(s => { const p = t.larga.en(0, s); return [p[0] - 9, p[1]]; }), f = 6 * (1 - c);
  d.piel = curva([[-8, -44], [22, -46], [44, -28], [53, 4], [52, 40], [50 + f, 80], [47 + f, 116], [40 + f * .6, 152], [36, 182], [34, 206], [22, 224], [2, 226], [-18, 216], [-27, 200], [-26, 186], ...at.reverse(), [-47, 34], [-50, 6], [-34, -28]], true);
  return { d, tr: {}, t, c };
}

// ---- Rótulos de la lámina (coordenadas del viewBox) ----
const guia = (r, d) => `<path ${r ? `data-r="${r}b"` : ''} d="${d}" fill="none" stroke="var(--fondo)" stroke-width="4.5" stroke-linecap="round"/><path ${r ? `data-r="${r}"` : ''} d="${d}" fill="none" stroke="var(--texto)" stroke-width="1.5" stroke-linecap="round"/>`;
const placa = (x, y, w, t, col) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="4" fill="var(--${col})"/><text class="t" x="${x + w / 2}" y="${y + 17}" text-anchor="middle">${t}</text>`;
const punto = r => `<circle data-r="${r}" r="3" fill="var(--texto)" stroke="var(--fondo)" stroke-width="1"/>`;
function rotulos() {
  return guia('', 'M30 70L30 118L148 167') + placa(10, 0, 60, 'Origen', 'azulb') + `<text class="f" x="10" y="43">Cabeza larga</text><text class="g" x="10" y="61">Tubérculo infraglenoideo</text>`
    + guia('', 'M264 116L250 116L190 177') + placa(264, 104, 60, 'Origen', 'azulb') + `<text class="f" x="264" y="147">Cabeza lateral</text><text class="g" x="264" y="164">Húmero, arriba</text><text class="g" x="264" y="181">del surco radial</text>`
    + guia('med', 'M70 292L112 292') + punto('medp') + placa(10, 280, 60, 'Origen', 'azulb') + `<text class="f" x="10" y="323">Cabeza medial</text><text class="g" x="10" y="340">Húmero, abajo</text><text class="g" x="10" y="357">del surco radial</text>`
    + guia('ins', 'M88 402L112 402') + punto('insp') + placa(10, 390, 78, 'Inserción', 'verdeb') + `<text class="g" x="10" y="432">Olécranon</text><text class="g" x="10" y="449">del cúbito</text>`
    + guia('', 'M72 218L92 218') + `<text class="g" x="10" y="223">Escápula</text>`
    + guia('', 'M264 76L234 76L203 130') + `<text class="g" x="268" y="81">Húmero</text>`
    + `<g class="soloMedial">` + guia('', 'M264 224L240 224L190 229') + `<text class="g" x="268" y="229">Surco radial</text></g><g class="medida"><path data-r="reglab" d="" fill="none" stroke="var(--fondo)" stroke-width="6" stroke-linecap="round"/><path data-r="antes" d="" fill="none" stroke="var(--hueso3)" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/><path data-r="regla" d="" fill="none" stroke="var(--rojo)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><text data-r="largo" class="f" x="254"></text></g>`
    + `<text data-r="radio" class="g" text-anchor="middle">Radio</text><text data-r="cubito" class="g" text-anchor="middle">Cúbito</text>`;
}
function moverRotulos({ t, c }, g) {
  const q = p => { const v = gira(p, g, OBLICUA); return [v[0] + 178, v[1] + 142]; };
  const a = q([0, 60]), b = q([0, 150]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
  const lado = (p, d, s, w) => { const k = d + w * Math.abs(nx) + 8 * Math.abs(ny); return { x: n(p[0] + s * nx * k), y: n(p[1] + s * ny * k + 5) }; };
  const i = q([-16, -8, -4]), mm = t.medial.en(.72, .14), m = [178 + mm[0], 142 + mm[1]], y0 = 177, y1 = 142 + t.iy - 57, yr = 142 + REPOSO - 57;
  const gi = `M88 402L112 402L${n(i[0])} ${n(i[1])}`, gm = `M70 292L116 292L${n(m[0])} ${n(m[1])}`;
  const re = `M234 ${y0}L244 ${y0}L244 ${n(y1)}L234 ${n(y1)}`;
  return {
    ins: { d: gi }, insb: { d: gi }, insp: { cx: n(i[0]), cy: n(i[1]) }, med: { d: gm }, medb: { d: gm }, medp: { cx: n(m[0]), cy: n(m[1]) },
    regla: { d: re }, reglab: { d: re }, antes: { d: `M244 ${n(Math.min(yr, y1 + 5))}L244 ${n(yr)}` },
    largo: { y: n((y0 + y1) / 2 + 12), texto: c < .3 ? 'Largo' : c > .7 ? 'Corto' : 'Se acorta' },
    radio: lado(q([12, mix(132, 116, c), 6]), mix(24, 27, c), -1, 20), cubito: lado(q([-9, 112, -4]), 26, 1, 24)
  };
}
// ---- Persona de perfil para la secuencia: se levanta de la silla empujando con las manos ----
// Los pies y la muñeca no se mueven; suben el hombro y la cadera. El ángulo del codo sale de esas distancias.
const TOBILLO = [0, -58], MUNECA = [-92, -480], PIERNA = 290, BRAZO = 205, ANTE = 168;
const rota = ([x, y], a) => { const r = a * Math.PI / 180, s = Math.sin(r), c = Math.cos(r); return [x * c - y * s, x * s + y * c]; };
const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
// dobla una cadena de dos segmentos entre P y Q; lado dice hacia dónde sale la articulación
function dobla(P, Q, a, b, lado) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.min(Math.hypot(dx, dy), a + b - .5), x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)) * lado;
  return [P[0] + (dx * x - dy * h) / l, P[1] + (dy * x + dx * h) / l];
}
const CADERA = [-6, 312];   // medida desde el hombro, en el tronco
function cuerpo(k) {        // k: 0 sentado … 1 brazos estirados
  const S = [mix(-214, -106, k) + 26 * Math.sin(Math.PI * k), mix(-676, -850, k)], lean = mix(6, 23, k) + 7 * Math.sin(Math.PI * k);
  const H = suma(S, rota(CADERA, lean)), R = dobla(H, TOBILLO, PIERNA, PIERNA, -1);
  const E = dobla(S, MUNECA, BRAZO, ANTE, 1);
  const w = Math.hypot(MUNECA[0] - S[0], MUNECA[1] - S[1]), inter = Math.acos(acota((BRAZO ** 2 + ANTE ** 2 - w * w) / (2 * BRAZO * ANTE), -1, 1)) * 180 / Math.PI;
  const alfa = Math.atan2(E[1] - S[1], E[0] - S[0]) * 180 / Math.PI - 90;
  return { S, H, R, E, lean, g: 180 - inter, alfa };
}
// cabeza y tronco en un solo contorno, desde el hombro (0,0)
const TRONCO = [[36, -58], [50, -69], [68, -70], [78, -75], [82, -86], [79, -94], [84, -99], [83, -105], [87, -110], [84, -117], [88, -122], [98, -126], [96, -133], [88, -146], [84, -158], [86, -170], [80, -192], [62, -211], [34, -220], [2, -216], [-22, -198], [-34, -172], [-33, -146], [-25, -122], [-20, -98], [-22, -74], [-34, -50], [-60, -26], [-80, 10], [-88, 60], [-82, 120], [-72, 180], [-68, 230], [-72, 290], [-40, 340], [30, 340], [70, 300], [78, 250], [76, 200], [82, 150], [92, 100], [92, 62], [74, 20], [48, -14], [36, -36]];
const CARA = [[[20, -140], [14, -150], [4, -148], [3, -138], [2, -128], [8, -116], [14, -116], [20, -117], [18, -126], [22, -130]], [[13, -136], [9, -138], [8, -132], [12, -128]], [[30, -104], [44, -92], [56, -84], [70, -80]], [[72, -152], [82, -153]], [[74, -104], [84, -105]]];
const PECHO = [[[0, -112], [-6, -78], [8, -44], [34, -26]], [[92, 84], [78, 104], [62, 106], [50, 96]], [[62, 130], [70, 142], [70, 158], [64, 170]], [[-72, 70], [-62, 110], [-60, 150], [-62, 190]]];
const FALDON = [[-72, 226], [-82, 262], [-84, 298], [-70, 334], [-30, 360], [30, 356], [66, 318], [80, 268], [81, 232], [40, 240], [0, 243], [-40, 238]];
const SILLA = {
  atras: '<path d="M-306 -290L-318 -2" fill="none" stroke="var(--tinta)" stroke-width="24"/><path d="M-306 -290L-318 -5" fill="none" stroke="var(--madera2)" stroke-width="16.5"/>',
  respaldo: curva([[-330, -300], [-338, -420], [-352, -560], [-362, -640], [-350, -654], [-332, -650], [-322, -560], [-308, -420], [-298, -300]], true),
  asiento: 'M-322 -322H-34Q-20 -322 -20 -306T-34 -288H-322Q-334 -288 -334 -305T-322 -322Z',
  brazo: 'M-336 -462H-36Q-20 -462 -20 -448T-36 -434H-336Q-348 -434 -348 -448T-336 -462Z'
};
// mano apoyada: el dorso arriba y los dedos abrazan la punta del descansabrazos
const APOYO = {
  forma: curva([[-20, -17], [2, -20], [26, -19], [48, -13], [66, -2], [78, 14], [80, 32], [74, 48], [62, 54], [52, 46], [50, 32], [40, 20], [20, 17], [-4, 18], [-20, 16]], true),
  borde: curva([[-14, -18], [2, -20], [26, -19], [48, -13], [66, -2], [78, 14], [80, 32], [74, 48], [62, 54], [52, 46], [50, 32], [40, 20], [20, 17], [-4, 18], [-14, 17]]),
  lineas: 'M46 -2C58 4 66 16 67 30M36 2C48 8 57 20 58 34'
};
function valoresFig(k) {
  const b = cuerpo(k), t = triceps(b.g, PERFIL), d = {}, L = p => p.map(q => suma(rota(q, b.lean), b.S));
  // la cabeza se queda mirando al frente: gira menos que el tronco, con el cuello de transición
  const cab = p => p.map(([x, y]) => { const u = suave(acota((-y - 10) / 80, 0, 1)), c = rota([x - 6, y + 50], -b.lean * .8 * u); return suma(rota([c[0] + 6, c[1] - 50], b.lean), b.S); });
  d.tronco = curva(cab(TRONCO), true); d.cara = CARA.map(p => curva(cab(p))).join(''); d.pecho = PECHO.map(p => curva(cab(p))).join('');
  d.faldon = curva(L(FALDON), true);
  const tramo = (P, Q, l) => l.map(([u, r]) => [...mix2(P, Q, u), r]);
  d.muslo = tubo(tramo(b.H, b.R, [[0, 55], [.2, 57], [.45, 53], [.7, 47], [.9, 42], [1, 41]]));
  d.short = tubo(tramo(b.H, b.R, [[0, 60], [.12, 67], [.28, 65], [.45, 59], [.64, 54]]));
  d.shortL = tubo(tramo(b.H, b.R, [[.12, 20], [.3, 42], [.5, 54], [.64, 52]]));
  d.pierna = tubo(tramo(b.R, TOBILLO, [[-.02, 40], [.12, 41], [.32, 44], [.55, 37], [.8, 26], [1, 24]]));
  d.rodilla = curva([suma(b.R, [22, -20]), suma(b.R, [30, 0]), suma(b.R, [22, 22])]);
  // brazo en su propio marco: hombro en 0,0 y codo en 0,205; luego gira completo
  const at = [.2, .4, .6, .8].map(s => { const p = t.larga.en(0, s); return [p[0] - 12, p[1]]; });
  d.brazo = curva([[-4, -50], [26, -40], [46, -10], [50, 30], [46, 80], [43, 120], [36, 160], [30, 190], [30, 210], [20, 226], [0, 229], [-20, 221], [-28, 204], [-29, 188], ...at.reverse(), [-46, 34], [-46, 0], [-32, -36]], true);
  d.ante = tubo([[-2, -4, 26], [2, 14, 29], [5, 44, 32], [5, 76, 29], [2, 114, 23], [1, 146, 18], [2, 164, 14]].map(q => [...gira([q[0], q[1], 0], b.g, PERFIL), q[2]]));
  d.musculo = curva([[-34, 8], [-24, 34], [-8, 58], [8, 66], [24, 44], [42, 14]]);
  for (const c of ['larga', 'lateral']) Object.assign(d, { [c]: t[c].forma, [c + 'S']: t[c].sombra, [c + 'L']: t[c].luz });
  d.tendon = t.tendon;
  return { d, tr: { marco: `translate(${n(b.S[0])} ${n(b.S[1])}) rotate(${n(b.alfa)})` }, g: b.g };
}
function figura() {
  const o = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"', l = 'fill="none" stroke="var(--hueso3)" stroke-width="2.8" stroke-linecap="round"';
  // piezas del mismo color sin costura: primero todos los bordes, luego todos los rellenos
  const une = (col, ...k) => k.map(x => `<path data-m="${x}" fill="none" ${o} stroke-width="7.6"/>`).join('') + k.map(x => `<path data-m="${x}" fill="var(--${col})"/>`).join('');
  const zapato = 'M-30 -62C-36 -40 -40 -20 -38 -2L78 -2C82 -18 66 -28 48 -34C36 -40 28 -52 24 -64Z', pie = f => `<path d="${zapato}" fill="var(--${f})" ${o} stroke-width="3.8"/><path d="M-38 -12L78 -12" ${l}/>`;
  return `${SILLA.atras}<path d="${SILLA.respaldo}" fill="var(--madera)" ${o} stroke-width="3.8"/>
<g transform="translate(22 -3)">${une('hueso2', 'pierna')}${pie('ropa2')}${une('ropa2', 'shortL')}</g>
<path d="${SILLA.asiento}" fill="var(--cojin)" ${o} stroke-width="3.8"/>
<path data-m="tronco" fill="var(--cuerpo)" ${o} stroke-width="3.8"/><path data-m="cara" ${l}/><path data-m="pecho" ${l}/>
${une('cuerpo', 'muslo', 'pierna')}<path data-m="rodilla" ${l}/>${pie('ropa')}${une('ropa', 'faldon', 'short')}
<path d="M-58 -434L-40 -2" stroke="var(--tinta)" stroke-width="24"/><path d="M-58 -434L-40 -5" stroke="var(--madera2)" stroke-width="16.5"/><path d="${SILLA.brazo}" fill="var(--madera)" ${o} stroke-width="3.8"/>
<g data-m="marco">${une('cuerpo', 'brazo', 'ante')}<path data-m="musculo" ${l}/>${vientreMarco('larga', 'rojo2', 3, false)}${vientreMarco('lateral', 'rojo', 3, false)}<path data-m="tendon" fill="var(--tendon)" ${o} stroke-width="2.6"/></g>
<g transform="translate(${MUNECA[0]} ${MUNECA[1]})"><path d="${APOYO.forma}" fill="var(--cuerpo)"/><path d="${APOYO.borde}" fill="none" ${o} stroke-width="3.8"/><path d="${APOYO.lineas}" ${l}/></g>`;
}

// ---- Tiempos ----
const rampa = (t, a, b) => suave(acota((t - a) / (b - a), 0, 1));
// empieza doblado, estira, espera y vuelve a doblar
const cicloCodo = t => { t %= 6; return rampa(t, .7, 2.7) - rampa(t, 3.7, 5.7); };
function tiempoDe(c) { let a = .7, b = 2.7; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; cicloCodo(m) < c ? a = m : b = m; } return a; }
// La secuencia es un relevo: cada persona hace su tramo y se lo pasa a la siguiente
const POSES = [0, .5, 1], RELEVO = [0, 1.7, 4.1, 7.2];
function estadoGesto(t) {
  t %= RELEVO[3];
  return POSES.map((k, i) => {
    const a = RELEVO[i], activa = t >= a && t < RELEVO[i + 1], d = t - a;
    if (!activa) return { activa, k, flecha: 0 };
    return { activa, k: i ? mix(POSES[i - 1], k, rampa(d, .15, 1.75)) : 0, flecha: i ? 1 : 0 };
  });
}
function gestoMarco() {
  const X = [105, 235, 363], flecha = (d, x, y, a) => `<path d="${d}" fill="none" stroke="var(--fondo)" stroke-width="24" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--rojo)" stroke-width="13" stroke-linecap="round"/><path d="M-21 11L0 -28L21 11Z" transform="translate(${x} ${y}) rotate(${a})" fill="var(--rojo)" stroke="var(--rojo)" stroke-width="6" stroke-linejoin="round"/>`;
  return POSES.map((k, i) => `<g class="fig" transform="translate(${X[i]} 326) scale(.297)">${figura()}${i ? `<g class="fl">${flecha('M52 -620L52 -740', 52, -748, 0)}</g>` : ''}</g>`).join('') + '<path d="M0 326H390" stroke="var(--linea)" stroke-width="1.5"/>';
}

const css = `:host{display:block;
--fondo:light-dark(#fff,#14171b);--texto:light-dark(#1f2327,#eef0f2);--texto2:light-dark(#555d65,#b3bac1);--linea:light-dark(#d9dde1,#343a41);
--tinta:light-dark(#23272c,#07090b);--hueso:light-dark(#e6e8ea,#d9dcdf);--hueso2:light-dark(#c9cdd1,#aeb4ba);--hueso3:light-dark(#8d949b,#747c84);
--piel:light-dark(#f6eeea,#2c2725);--piel2:light-dark(#d9c8c0,#5e4f48);--piel3:light-dark(#a58d83,#c0a69b);
--rojo:#cf4a3f;--rojo2:#c03f36;--rojo3:#7d1f1b;--fibra:#7d1f1b;--luz:#f2a596;--tendon:#f7ecd9;--tendon2:#c9b48f;
--azul:light-dark(#3157d0,#5b7ff0);--verde:light-dark(#2a8750,#3aa566);--azulb:#3157d0;--verdeb:#25794a;
--cuerpo:light-dark(#e3e5e8,#c3c8cd);--ropa:light-dark(#aeb4ba,#7f878f);--ropa2:light-dark(#838b93,#5c646c);--madera:light-dark(#e2b678,#c99a5c);--madera2:light-dark(#c08f50,#94682f);--cojin:light-dark(#5f8f96,#4c7a81)}
*{box-sizing:border-box;min-width:0}
.hoja{margin:0;background:var(--fondo);color:var(--texto);font:400 18px/1.45 "Alegreya Sans","Segoe UI",Roboto,sans-serif;overflow-x:clip}
main{max-width:1000px;margin:auto;padding:18px 18px 40px}
h1{font-size:clamp(34px,9.5vw,52px);line-height:1.02;font-weight:800;margin:0;letter-spacing:-.01em}
.latin{font-style:italic;font-size:20px;color:var(--texto2);margin:3px 0 0}
h2{font-size:26px;line-height:1.1;font-weight:800;margin:0 0 8px}
p{margin:0 0 12px;max-width:62ch}
svg{display:block;width:100%;height:auto;overflow:visible}
svg text{font-family:inherit;fill:var(--texto);font-size:17px}
svg .f{font-weight:700}svg .g{fill:var(--texto2);font-size:16.5px}svg .t{fill:#fff;font-weight:700;font-size:16.5px}
.lamina{margin:0 -10px}
.mando{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;align-items:center;margin:2px 0 26px}
button{width:52px;height:52px;border-radius:50%;border:0;background:var(--texto);color:var(--fondo);display:grid;place-items:center;cursor:pointer;touch-action:manipulation}
button svg{width:22px;height:22px}
:focus-visible{outline:3px solid var(--azul);outline-offset:3px;border-radius:8px}button:focus-visible{border-radius:50%}
.mando label{font-weight:700;display:block}
input[type=range]{width:100%;height:44px;margin:0;accent-color:var(--rojo);cursor:pointer;touch-action:pan-y}
#estado{grid-column:1/-1;font-size:19px;font-weight:500;margin:0;min-height:1.45em}
ul{list-style:none;margin:0 0 30px;padding:0}
li{padding:10px 0;border-top:1px solid var(--linea)}
li b{display:block;font-size:20px;line-height:1.2}
.pasos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:8px 0 30px;padding:0;border:0;font-size:16.5px;line-height:1.25}
.pasos div{border-top:4px solid var(--linea);padding-top:8px;transition:border-color .3s}
.pasos div.on{border-color:var(--rojo)}
.pasos b{display:block;font-size:19px}
.pie{font-size:15px;color:var(--texto2);border-top:1px solid var(--linea);padding-top:14px}
.pie a{color:inherit}
.fig,.encima,.oculta,.medida,.soloMedial{transition:opacity .35s}
#ver{grid-column:1/-1;width:auto;height:48px;border-radius:24px;padding:0 22px;justify-self:start;background:none;color:var(--texto);border:2px solid var(--texto);font-family:inherit;font-weight:700;font-size:18px;line-height:1}
#ver[aria-pressed=true]{background:var(--texto);color:var(--fondo)}
#ver:focus-visible{border-radius:24px}
.soloMedial{opacity:0}.ver .soloMedial{opacity:1}.ver .encima{opacity:.14}.ver .oculta,.ver .medida{opacity:0}
@media(min-width:820px){.dos{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:44px;align-items:center}.lamina{max-width:480px}}`;
const html = `<div class="hoja"><main>
<h1>Tríceps braquial</h1>
<p class="latin">Musculus triceps brachii</p>
<div class="dos">
<div>
<div class="lamina"><svg id="lamina" viewBox="0 -6 400 592" role="img" aria-label="Brazo derecho visto por detrás y un poco de lado. La cabeza larga del tríceps nace en la escápula; la lateral y la medial, en el húmero. Las tres llegan al olécranon del cúbito. Al estirar el codo, el músculo se acorta y se abulta."></svg></div>
<div class="mando">
<button id="play" type="button" aria-label="Pausar"></button>
<div><label for="codo">Estira el codo tú</label><input id="codo" type="range" min="0" max="100" step="0.5" value="0"></div>
<p id="estado">Doblado: el músculo está largo.</p>
<button id="ver" type="button" aria-pressed="false">Ver la cabeza medial</button>
</div>
</div>
<div>
<p>Hace lo contrario que el bíceps: se acorta cuando el codo se estira. Sus tres cabezas acaban en un tendón que jala el olécranon, la punta del codo.</p>
<ul>
<li><b>Estira el codo</b>Es su trabajo principal.</li>
<li><b>La cabeza medial trabaja siempre</b>Las otras dos la tapan casi toda y entran de lleno cuando hay resistencia.</li>
<li><b>La cabeza larga también mueve el hombro</b>Es la única que lo cruza: ayuda a llevar el brazo hacia atrás y a pegarlo al cuerpo.</li>
</ul>
</div>
</div>
<h2>Cuando te levantas empujando la silla</h2>
<svg id="gesto" viewBox="0 0 390 330" role="img" aria-label="Tres pasos: una persona sentada con los codos doblados y las manos en los descansabrazos, empuja hacia abajo y sube, y termina con los brazos estirados y el tríceps corto y abultado."></svg>
<div class="pasos" id="pasos"><div><b>Sentado</b>Codos doblados, tríceps largo.</div><div><b>Empujas</b>Se acorta y estira el codo.</div><div><b>Arriba</b>Queda corto y abultado.</div></div>
<p class="pie">Brazo derecho, visto por detrás y un poco de lado. Es un esquema: faltan los demás músculos y el abultamiento está exagerado para que se note. La línea punteada marca la parte tapada de la cabeza medial. Al levantarte, las piernas también empujan.<br><br>Anatomía revisada en
<a target="_blank" rel="noopener" href="https://www.kenhub.com/es/library/anatomia-es/musculo-triceps-braquial">Kenhub</a>,
<a target="_blank" rel="noopener" href="https://radiopaedia.org/articles/triceps-brachii?lang=gb">Radiopaedia</a>,
<a target="_blank" rel="noopener" href="https://www.elsevier.com/resources/anatomy/muscular-system/muscles-of-upper-limb-left/triceps-brachii-muscle-left/18585">Elsevier Complete Anatomy</a>,
<a target="_blank" rel="noopener" href="https://teachmeanatomy.info/es/miembro-superior/musculos/brazo/">TeachMeAnatomy</a> y
<a target="_blank" rel="noopener" href="https://www.ncbi.nlm.nih.gov/books/NBK536996/">StatPearls</a>. El gesto, en
<a target="_blank" rel="noopener" href="https://www.health.harvard.edu/exercise-and-fitness/tricep-workouts-you-can-do-at-home">Harvard Health</a>.</p>
</main></div>`;
function abre(raiz) {

// ---- Página ----
const $ = i => raiz.getElementById(i), lam = $('lamina'), ges = $('gesto'), codo = $('codo'), play = $('play'), pasos = [...$('pasos').children];
lam.innerHTML = laminaPrincipal() + rotulos();
ges.innerHTML = gestoMarco();
const partes = raiz => [...raiz.querySelectorAll('[data-m]')].map(e => [e, e.dataset.m]);
function pinta(lista, v) {
  for (const [e, k] of lista) if (v.d[k] != null) e.setAttribute('d', v.d[k]); else if (v.tr[k] != null) e.setAttribute('transform', v.tr[k]);
}
const pl = partes(lam), rot = Object.fromEntries([...lam.querySelectorAll('[data-r]')].map(e => [e.dataset.r, e]));
let c = -1, dicho = '';
function pon(nc) {
  if (Math.abs(nc - c) < 1e-4) return;
  c = nc;
  const v = valores(mix(ANG[0], ANG[1], c));
  pinta(pl, v);
  const r = moverRotulos(v, mix(ANG[0], ANG[1], c));
  for (const k in r) for (const a in r[k]) a === 'texto' ? rot[k].textContent !== r[k][a] && (rot[k].textContent = r[k][a]) : rot[k].setAttribute(a, r[k][a]);
  const t = c < .12 ? 'Doblado: el músculo está largo.' : c > .85 ? 'Estirado: quedó corto y abultado.' : 'A medias: se acorta y jala el cúbito.';
  if (t !== dicho) $('estado').textContent = dicho = t;
}
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let anda = !quieto, reloj = 0, reloj2 = 0, antes = 0;
const ICONO = { si: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 3h4v16H5zM13 3h4v16h-4z" fill="currentColor"/></svg>', no: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M6 2.5v17L19.5 11z" fill="currentColor"/></svg>' };
function boton() { play.innerHTML = anda ? ICONO.si : ICONO.no; play.setAttribute('aria-label', anda ? 'Pausar' : 'Reproducir'); }
play.onclick = () => { anda = !anda; if (anda) reloj = tiempoDe(c); boton(); };
const ver = $('ver');
ver.onclick = () => { const x = lam.classList.toggle('ver'); ver.setAttribute('aria-pressed', x); ver.textContent = x ? 'Ver las tres cabezas' : 'Ver la cabeza medial'; };
codo.oninput = () => { anda = false; boton(); pon(codo.value / 100); };
// cada persona usa el mismo músculo que la lámina, visto de perfil
const gente = [...ges.querySelectorAll('.fig')].map(e => ({ e, p: partes(e), flecha: e.querySelector('.fl'), k: null }));
function gesto(t) {
  estadoGesto(t).forEach((s, i) => {
    const f = gente[i];
    f.e.style.opacity = s.activa ? 1 : .42;
    pasos[i].classList.toggle('on', s.activa);
    if (f.flecha) f.flecha.style.opacity = s.flecha;
    if (f.k === s.k) return;
    f.k = s.k;
    pinta(f.p, valoresFig(s.k));
  });
}
const visto = new Map([[lam, true], [ges, true]]);
const mira = new IntersectionObserver(x => x.forEach(i => visto.set(i.target, i.isIntersecting)));
mira.observe(lam); mira.observe(ges);
function cuadro(ahora) {
  const dt = Math.min(.05, (ahora - antes) / 1000 || 0); antes = ahora;
  if (anda && visto.get(lam)) { reloj += dt; pon(cicloCodo(reloj)); codo.value = c * 100; }
  if (!quieto && visto.get(ges)) { reloj2 += dt; gesto(reloj2); }
  requestAnimationFrame(cuadro);
}
boton();
pon(quieto ? .6 : 0); codo.value = c * 100;
gesto(0);
if (quieto) gente.forEach((f, i) => { f.e.style.opacity = 1; pinta(f.p, valoresFig(POSES[i])); if (f.flecha) f.flecha.style.opacity = 1; });
requestAnimationFrame(cuadro);
}
(window.LAMINAS = window.LAMINAS || {})['triceps'] = { css, html, abre, mini: { vb: '66 62 330 520', marco: laminaPrincipal, prepara: svg => { const p = [...svg.querySelectorAll('[data-m]')]; return t => { const v = valores(ANG[0] + (ANG[1] - ANG[0]) * cicloCodo(t)); for (const e of p) { const k = e.dataset.m; if (v.d[k] != null) e.setAttribute('d', v.d[k]); else if (v.tr[k] != null) e.setAttribute('transform', v.tr[k]); } }; } } };
})();
