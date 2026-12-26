/* Lámina "biceps-triceps". La genera arma.js a partir de su carpeta; los cambios se hacen allá. */
(() => {
/* ARTE: funciones puras. Entra el ángulo del codo y quién trabaja; sale el dibujo. 1 cm ≈ 6.8 u.
   Vista: brazo derecho por su lado externo; el frente del cuerpo queda a la derecha, así que
   el bíceps se ve adelante y el tríceps atrás. Piezas tomadas de biceps/src y triceps/src. */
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

// Articulaciones, con el hombro en (0,0)
const CODO = [6, 205];
const INSERCION = [11, 31];           // bíceps: en el radio, medido desde el codo
const TENDON = 54;                    // el tendón no se estira: largo fijo
const ANG = [6, 120];                 // estirado, doblado
// lleva un punto del antebrazo al dibujo según el ángulo del codo
function gira([x, y], g) {
  const r = g * Math.PI / 180, s = Math.sin(r), c = Math.cos(r);
  return [CODO[0] + x * c + y * s, CODO[1] - x * s + y * c];
}
// Tubo: contorno de un hueso o segmento a partir de puntos [x, y, radio]
function tubo(p) {
  const izq = [], der = [], m = p.length;
  const dir = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  p.forEach(([x, y, r], i) => { const [u, w] = dir(i); izq.push([x + w * r, y - u * r]); der.unshift([x - w * r, y + u * r]); });
  const punta = (i, s) => { const [u, w] = dir(i), [x, y, r] = p[i]; return [.75, 1, .75].map((k, j) => { const l = (j - 1) * r * .62 * -s; return [x + u * r * k * s + w * l, y + w * r * k * s - u * l]; }); };
  return curva([...punta(0, -1), ...izq, ...punta(m - 1, 1), ...der], true);
}
// Un vientre muscular entre A (arriba) y B (abajo). f = qué parte del grosor cae al frente.
function vientre(A, B, ancho, f, fibras, semilla, pico, filo) {
  const N = 14, atras = [], frente = [], eje = t => [mix(A[0], B[0], t), mix(A[1], B[1], t)];
  const perfil = t => Math.sin(Math.PI * t ** pico) ** filo;
  const borde = (t, s) => {                       // s: 0 atrás … 1 al frente
    const e = eje(t), w = 4.4 + (ancho - 4.4) * Math.max(0, perfil(t));
    const f2 = mix(.5, f, Math.min(1, perfil(t) * 1.2));
    return [e[0] + w * (s - 1 + f2), e[1] + (s - .5) * 3];
  };
  for (let i = 0; i <= N; i++) { atras.push(borde(i / N, 0)); frente.push(borde(i / N, 1)); }
  let hilos = '';
  for (let i = 1; i < fibras; i++) {
    const s = i / fibras, az = Math.abs(Math.sin(i * 12.9898 + semilla) * 43758.5453) % 1;
    const a = .05 + .13 * az, b = .95 - .15 * ((az * 7) % 1), p = [];
    for (let j = 0; j <= 7; j++) p.push(borde(mix(a, b, j / 7), s));
    hilos += curva(p);
  }
  const franja = (s0, s1, a, b) => {
    const p = [], q = [];
    for (let j = 0; j <= 7; j++) { const t = mix(a, b, j / 7), h = Math.sin(Math.PI * j / 7) * (s1 - s0) / 2, m = (s0 + s1) / 2; p.push(borde(t, m - h)); q.unshift(borde(t, m + h)); }
    return curva(p.concat(q), true);
  };
  return {
    forma: curva(atras.concat(frente.reverse()), true),
    hilos,
    luz: franja(.55, .85, .14, .8),
    sombra: curva([0, .15, .3, .5, .7, .85, 1].map(t => borde(t, 0)).concat([1, .85, .7, .5, .3, .15, 0].map(t => borde(t, .24))), true),
    puntaA: curva([borde(0, 0), borde(.1, .1), borde(.2, .45), borde(.1, .9), borde(0, 1)], true),
    puntaB: curva([borde(1, 0), borde(.88, .15), borde(.7, .5), borde(.88, .9), borde(1, 1)], true),
    frente: t => borde(t, 1),
    adentro: borde
  };
}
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
// ---- Los dos músculos ----
// El tendón del tríceps baja recto y rodea la parte de atrás del codo hasta el olécranon.
const OLE = [-21, -12], RADIO_OLE = Math.hypot(...OLE);
function rutaTriceps(g) {
  const p = gira(OLE, g), fi = Math.atan2(p[1] - CODO[1], CODO[0] - p[0]);   // 0 = justo atrás del codo; positivo = ya va por debajo
  const fin = CODO[1] + RADIO_OLE * fi;                                      // altura del final si la ruta se desenrolla
  const en = s => { const y = fin - s, a = (y - CODO[1]) / RADIO_OLE; return a > 0 ? [CODO[0] - RADIO_OLE * Math.cos(a), CODO[1] + RADIO_OLE * Math.sin(a), Math.sin(a), Math.cos(a)] : [mix(CODO[0] - RADIO_OLE, p[0], acota(1 - s / 30, 0, 1) * (fi < 0 ? 1 : 0)), y, 0, 1]; };
  return { fin, en, p };
}
function triceps(g, tr) {
  const R = rutaTriceps(g), x = CODO[0] - RADIO_OLE, y = R.fin, largo = y - 96, gordo = (146 / largo) ** .95 * (1 + .05 * tr);
  const larga = penada({ a0: [-6, 27], a1: [10, 34], t0: [x - 4, y - 56], t1: [x + 2, y - 120], b0: -29 * gordo, b1: -4, fibras: 12, semilla: 3 });
  const lateral = penada({ a0: [0, 72], a1: [-9, 36], t0: [x + 9, y - 44], t1: [x - 1, y - 112], b0: 5 * gordo, b1: -13 * gordo, fibras: 13, semilla: 8 });
  const medial = penada({ a0: [-3, 128], a1: [-9, 92], t0: [x + 7, y - 14], t1: [x + 4, y - 60], b0: 5, b1: 2, fibras: 6, semilla: 5 });
  const T = [[118, 1], [104, 3], [84, 5.4], [62, 6.6], [44, 6.6], [26, 6], [12, 6.4], [0, 6]], a = [], b = [];
  for (const [s, w] of T) { const [px, py, ux, uy] = R.en(s); a.push([px - uy * w, py + ux * w]); b.unshift([px + uy * w, py - ux * w]); }
  const vetas = [-.4, .4].map(k => curva([92, 66, 40, 12].map(s => { const [px, py, ux, uy] = R.en(s); return [px + uy * k * 8, py - ux * k * 8]; }))).join('');
  return { larga, lateral, medial, tendon: curva(a.concat(b), true), vetas, fin: R.fin, p: R.p, en: R.en };
}
function biceps(g, bi) {
  const I = gira(INSERCION, g), c = (g - ANG[0]) / (ANG[1] - ANG[0]);
  const Bx = mix(25, 23, c), By = I[1] - Math.sqrt(TENDON ** 2 - (I[0] - Bx) ** 2), B = [Bx, By];
  const gordo = (143 / (By - 40)) ** .95 * (1 + .05 * bi);
  const larga = vientre([15, 40], [B[0] - 1.6, B[1]], 28 * gordo, .74, 12, 3, mix(1.0, .92, c), mix(.85, 1.12, c));
  const corta = vientre([39, 28], [B[0] + 2, B[1] - 2], 26 * gordo, .68, 11, 8, mix(1.12, 1.1, c), mix(.85, 1.12, c));
  const u = gira([INSERCION[0] + 9, INSERCION[1] - 16], g), c1 = [B[0] + 1, B[1] + 20], tend = [], izq = [], der = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, p = cubica(B, c1, u, I, t), q = cubica(B, c1, u, I, Math.min(1, t + .02)), q0 = cubica(B, c1, u, I, Math.max(0, t - .02));
    let dx = q[0] - q0[0], dy = q[1] - q0[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = mix(4.2, 3.1, Math.min(1, t * 1.6)) - (t > .9 ? (t - .9) * 14 : 0);
    izq.push([p[0] + dy * w, p[1] - dx * w]); der.unshift([p[0] - dy * w, p[1] + dx * w]); tend.push(p);
  }
  const lengua = larga.adentro(.68, .55), l0 = larga.adentro(.86, .22), l1 = larga.adentro(.86, .84);
  return { larga, corta, I, B, tendon: curva([lengua, l0].concat(der.slice().reverse().slice(1), izq.slice().reverse().slice(0, -1), [l1]), true), brillo: curva(tend.slice(0, 8)) };
}
// Color de un músculo según cuánto trabaja: 0 pálido, 1 rojo vivo
const CALMA = { rojo: '#dcb3ab', rojo2: '#d3a69d', rojo3: '#a87a72', fibra: '#b38880', luz: '#efd6cf' }, VIVO = { rojo: '#cf4a3f', rojo2: '#c03f36', rojo3: '#7d1f1b', fibra: '#7d1f1b', luz: '#f2a596' };
function tinte(a) {
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), o = {};
  for (const k in VIVO) { const x = h(CALMA[k]), y = h(VIVO[k]); o[k] = '#' + x.map((v, i) => Math.round(mix(v, y[i], a)).toString(16).padStart(2, '0')).join(''); }
  return o;
}

// m dice quién trabaja: 0 = bíceps, 1 = tríceps
function valores(g, m) {
  const c = (g - ANG[0]) / (ANG[1] - ANG[0]), b = biceps(g, 1 - m), t = triceps(g, m), d = {};
  for (const [p, k, v] of [['b', 'larga', b.larga], ['b', 'corta', b.corta], ['t', 'larga', t.larga], ['t', 'lateral', t.lateral], ['t', 'medial', t.medial]]) {
    const q = p + k; d[q] = v.forma; d[q + 'S'] = v.sombra; d[q + 'L'] = v.luz; d[q + 'H'] = v.hilos; d[q + 'A'] = v.puntaA || v.punta;
  }
  d.btendon = b.tendon; d.brillo = b.brillo; d.ttendon = t.tendon; d.vetas = t.vetas;
  // piel: adelante sigue al bíceps y atrás al tríceps
  const med = g / 2, r = med * Math.PI / 180, bis = (x, y) => gira([x, y], med);
  const frente = s => { const p = b.corta.frente(s); return [p[0] + 11, p[1]]; }, atras = [.12, .3, .5, .7, .9].map(s => { const p = t.larga.en(0, s); return [p[0] - 9, p[1]]; });
  const cod = s => { const [x, y, ux, uy] = t.en(s); return [x - uy * 14, y + ux * 14]; };
  d.piel = curva([[-6, -34], [-30, -22], [-42, 4], ...atras, cod(24), cod(2), gira([-30, 20], g), gira([-33, 44], g), gira([-33, 76], g), gira([-27, 120], g), gira([-19, 164], g),
    gira([-9, 181], g), gira([9, 181], g), gira([20, 164], g), gira([29, 120], g), gira([36, 80], g), gira([34, 60], g),
    bis(Math.min(24 / Math.cos(r), 40), 0), frente(.93), frente(.75), frente(.55), frente(.38), frente(.2), [56, 26], [50, -10], [28, -32]], true);
  const giro = `rotate(${n(-g)} ${CODO[0]} ${CODO[1]}) translate(${CODO[0]} ${CODO[1]})`, puno = gira([4, 208], g);
  return { d, tr: { giro, giro2: giro, giro3: giro, giro4: giro, cuelga: `translate(${n(puno[0])} ${n(puno[1])})` }, b, t, c, puno };
}
// Huesos fijos (hombro en 0,0)
const HUESO = {
  hombroplato: curva([[17, -24], [23, -25], [30, -22], [40, -24], [56, -21], [72, -24], [74, -8], [70, 30], [60, 74], [46, 118], [38, 128], [32, 120], [31, 86], [27, 48], [22, 26], [20, 14], [18, 0], [15, -14]], true),
  espina: curva([[-33, -32], [-36, -20], [-24, -8], [0, 4], [22, 14], [30, 0], [22, -16], [0, -26], [-16, -34]], true),
  coracoides: curva([[24, -21], [30, -29], [40, -29], [48, -21], [49, -10], [43, -4], [36, -7], [36, -14], [30, -15]], true),
  acromion: curva([[-33, -18], [-36, -28], [-25, -38], [-8, -43], [10, -42], [17, -37], [12, -31], [-6, -32], [-20, -28], [-27, -19]], true),
  clavicula: curva([[13, -44], [26, -48], [44, -47], [62, -42], [80, -42], [94, -48], [104, -52], [110, -44], [106, -35], [94, -34], [78, -32], [60, -32], [42, -37], [26, -38], [14, -35]], true),
  humero: curva([[0, -21], [12, -17], [19, -8], [20, 4], [17, 16], [12, 30], [10, 60], [9, 100], [9, 140], [11, 168], [16, 186], [20, 200], [18, 213], [8, 219], [-3, 216], [-9, 206], [-11, 192], [-9, 168], [-9, 140], [-10, 100], [-11, 60], [-14, 34], [-20, 18], [-22, 2], [-18, -12], [-10, -19]], true),
  // antebrazo estirado, codo en (0,0)
  cubito: curva([[-9, -20], [-18, -20], [-22, -10], [-21, 6], [-18, 24], [-17, 60], [-16, 100], [-15, 136], [-17, 154], [-16, 166], [-11, 172], [-8, 164], [-5, 154], [-7, 136], [-8, 100], [-8, 64], [-5, 42], [2, 32], [13, 24], [14, 16], [6, 15], [-4, 13], [-11, 7], [-14, -2], [-12, -12]], true),
  radio: curva([[-5, 15.5], [4, 17.5], [13, 15.5], [16, 18], [15.5, 23], [11, 26], [10, 29], [14, 32], [14, 39], [10, 47], [10, 70], [13, 100], [13, 130], [16, 152], [17, 166], [10, 171], [1, 168], [-2, 158], [1, 142], [4, 120], [3, 90], [1, 60], [1, 40], [1, 28], [-1, 26], [-6, 23], [-7, 18]], true),
  tuberosidad: curva([[10, 24], [14.5, 30], [15, 39], [10.5, 49], [5, 45], [4, 34], [6, 26]], true)
};
const MANO = {  // puño visto por el lado del pulgar; muñeca en y=168
  contorno: curva([[-18.5, 170], [-21, 181], [-25, 196], [-25, 212], [-19, 225], [-6, 231], [10, 231], [24, 227], [32, 217], [34, 204], [31, 192], [25, 184], [20, 177], [18.5, 170]]),
  puno: curva([[-16, 163], [-20, 181], [-25, 196], [-25, 212], [-19, 225], [-6, 231], [10, 231], [24, 227], [32, 217], [34, 204], [31, 192], [25, 184], [19, 177], [16, 163]], true),
  indice: 'M-22 219C-12 222 -3 217 0 209C3 201 11 197 19 199C27 201 30 208 26 214C22 219 14 219 11 214C9 211 11 207 15 208M0 209C-1 218 -4 226 -9 230',
  pulgar: curva([[-6, 176], [3, 175], [14, 180], [24, 187], [33, 196], [36, 205], [32, 211], [25, 208], [17, 201], [7, 197], [-3, 193], [-9, 185]], true),
  una: 'M35 203C31 201 28 203 28 208M20 184C18 187 17 190 18 193'
};


const trazo = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"';
const hueso = (d, id, dx = -5, dy = 0, w = 1.4) => `<clipPath id="bt-${id}"><path d="${d}"/></clipPath><path d="${d}" fill="var(--hueso)"/><g clip-path="url(#bt-${id})"><path d="${d}" fill="none" stroke="var(--hueso2)" stroke-width="9" transform="translate(${dx} ${dy})"/></g><path d="${d}" fill="none" ${trazo} stroke-width="${w}"/>`;
const mano = (f, t, w) => `<path d="${MANO.puno}" fill="${f}"/><path d="${MANO.contorno}" fill="none" stroke="${t}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${MANO.indice}" fill="none" stroke="${t}" stroke-width="${w}" stroke-linecap="round"/><path d="${MANO.pulgar}" fill="${f}" stroke="${t}" stroke-width="${w}"/><path d="${MANO.una}" fill="none" stroke="${t}" stroke-width="${w * .75}" stroke-linecap="round"/>`;
const carne = (k, col, w = 1.5, hilo = true) => `<path data-m="${k}" fill="var(--${col})" ${trazo} stroke-width="${w}"/><path data-m="${k}S" fill="var(--rojo3)" opacity=".32"/><path data-m="${k}L" fill="var(--luz)" opacity=".42"/>${hilo ? `<path data-m="${k}H" fill="none" stroke="var(--fibra)" stroke-width=".8" stroke-linecap="round" opacity=".75"/>` : ''}`;
const cuerda = (d, w = 4.8) => `<path d="${d}" fill="none" stroke="var(--tinta)" stroke-width="${w + 2.8}"/><path d="${d}" fill="none" stroke="var(--tendon)" stroke-width="${w}" stroke-linecap="round"/>`;

const OX = 158, OY = 100;             // dónde cae el hombro dentro de la lámina
const GANCHO = [226, -92];            // de dónde cuelga la liga
function laminaPrincipal() {
  return `<g transform="translate(${OX} ${OY})">
<defs><linearGradient id="bt-desv" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="42"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="bt-mpiel" maskUnits="userSpaceOnUse" x="-160" y="-130" width="420" height="640"><rect x="-160" y="-130" width="420" height="640" fill="url(#bt-desv)"/></mask></defs>
<g mask="url(#bt-mpiel)"><path data-m="piel" fill="var(--piel)" stroke="var(--piel2)" stroke-width="1.4"/></g>
<path d="${HUESO.espina}" fill="var(--hueso2)" ${trazo} stroke-width="1.2"/>${hueso(HUESO.hombroplato, 'h1', 6, 0)}<path d="M66 -14C62 20 52 66 40 112M34 30C38 60 38 90 36 112" fill="none" stroke="var(--hueso3)" stroke-width="1.2" stroke-linecap="round"/>
<g data-a="t">${cuerda('M10 26C6 27 1 29 -4 33', 6)}${carne('tlarga', 'rojo2')}</g>
<g data-m="giro">${hueso(HUESO.cubito, 'h2', -4)}<path d="${VERDE}" fill="var(--verde)" ${trazo} stroke-width="1"/></g>
${hueso(HUESO.humero, 'h3', -6, 2)}
<path d="M-14 -13C-7 -7 5 -8 11 -15M11 2C13 10 11 20 8 30M-10 190C-3 184 6 184 13 190" fill="none" stroke="var(--hueso3)" stroke-width="1.2" stroke-linecap="round"/><circle cx="6" cy="205" r="7" fill="none" stroke="var(--hueso3)" stroke-width="1.2"/>
<g data-a="t">${carne('tmedial', 'rojo2')}${carne('tlateral', 'rojo')}</g>
<path data-m="ttendon" fill="var(--tendon)" ${trazo} stroke-width="1.3"/><path data-m="vetas" fill="none" stroke="var(--tendon2)" stroke-width="1" stroke-linecap="round"/>
${hueso(HUESO.clavicula, 'h4', 0, 6)}${hueso(HUESO.acromion, 'h5', -2, 6)}${hueso(HUESO.coracoides, 'h6', 3, 0)}
<g data-m="giro2">${hueso(HUESO.radio, 'h7', -4)}<path d="${HUESO.tuberosidad}" fill="var(--verde)" ${trazo} stroke-width="1"/></g>
<g data-a="b">${carne('bcorta', 'rojo2')}${cuerda('M43 -8C44 6 41 16 39 32')}<path data-m="bcortaA" fill="var(--tendon)"/>${carne('blarga', 'rojo')}${cuerda('M20 -18C9 -17 9 -4 12 8C14 18 15 28 15 44')}<path data-m="blargaA" fill="var(--tendon)"/></g>
<path data-m="btendon" fill="var(--tendon)" ${trazo} stroke-width="1.3"/><path data-m="brillo" fill="none" stroke="var(--tendon2)" stroke-width="1" stroke-linecap="round" opacity=".7"/>
<g data-o="liga"><path d="M${GANCHO[0] - 14} ${GANCHO[1] - 8}H${GANCHO[0] + 14}V${GANCHO[1]}H${GANCHO[0] - 14}Z" fill="var(--hueso3)" ${trazo} stroke-width="1.4"/><circle cx="${GANCHO[0]}" cy="${GANCHO[1] + 6}" r="6" fill="none" stroke="var(--tinta)" stroke-width="5.6"/><circle cx="${GANCHO[0]}" cy="${GANCHO[1] + 6}" r="6" fill="none" stroke="var(--hueso3)" stroke-width="3"/><path data-r="ligaB" fill="none" stroke="var(--tinta)" stroke-linecap="round"/><path data-r="ligaC" fill="none" stroke="var(--liga)" stroke-linecap="round"/></g>
<g data-o="pesa"><g data-m="cuelga"><path d="${PESA.asa}" fill="var(--pesa)" ${trazo} stroke-width="1.6"/><path d="${PESA.bola}" fill="var(--pesa)" ${trazo} stroke-width="1.6"/><path d="${PESA.brillo}" fill="none" stroke="var(--pesa2)" stroke-width="5" stroke-linecap="round"/></g></g>
<g data-m="giro3">${mano('var(--piel)', 'var(--piel3)', 1.5)}</g>
</g>`;
}
const VERDE = curva([[-10, -20], [-18, -20.5], [-22, -11], [-21, 2], [-16.5, 4], [-15, -4], [-13, -12]], true);
const PESA = {   // cuelga del puño: (0,0) es el centro del puño
  asa: 'M-10 -4L-15 40H15L10 -4Q0 -14 -10 -4Z',
  bola: 'M-21 34C-36 42 -42 56 -40 70C-38 82 -32 90 -24 94H24C32 90 38 82 40 70C42 56 36 42 21 34C8 28 -8 28 -21 34Z',
  brillo: 'M-27 62C-26 54 -22 48 -16 45'
};

// ---- Rótulos (coordenadas del viewBox) ----
const guia = d => `<path d="${d}" fill="none" stroke="var(--fondo)" stroke-width="4.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--texto)" stroke-width="1.5" stroke-linecap="round"/>`;
const guiaViva = r => `<path data-r="${r}b" fill="none" stroke="var(--fondo)" stroke-width="4.5" stroke-linecap="round"/><path data-r="${r}" fill="none" stroke="var(--texto)" stroke-width="1.5" stroke-linecap="round"/>`;
// Letrero de cada músculo: nombre y, debajo, qué está haciendo
const letrero = (k, x, y, t) => `<text class="f" x="${x}" y="${y}">${t}</text><g data-r="${k}on"><rect x="${x}" y="${y + 9}" width="82" height="28" rx="14" fill="var(--rojob)"/><text class="t" data-r="${k}txt" x="${x + 41}" y="${y + 29}" text-anchor="middle">Trabaja</text></g><g data-r="${k}off"><rect x="${x + .75}" y="${y + 9.75}" width="80.5" height="26.5" rx="13.25" fill="var(--fondo)" stroke="var(--hueso3)" stroke-width="1.5"/><text class="s" x="${x + 41}" y="${y + 29}" text-anchor="middle">Se relaja</text></g>`;
const punta = 'M-13 7L0 -15L13 7Z';
const tiron = k => `<g data-r="${k}f"><path data-r="${k}fb" fill="none" stroke="var(--fondo)" stroke-width="13" stroke-linecap="round"/><path data-r="${k}fl" fill="none" stroke="var(--rojo)" stroke-width="7" stroke-linecap="round"/><path data-r="${k}fp" d="${punta}" fill="var(--rojo)" stroke="var(--fondo)" stroke-width="2" stroke-linejoin="round"/></g>`;
function rotulos() {
  return guia('M66 112H92L143 100') + `<text class="g" x="6" y="117">Húmero</text>` + guiaViva('tg') + letrero('t', 6, 184, 'Tríceps') + guia('M238 94H222L201 165') + letrero('b', 242, 100, 'Bíceps')
    + tiron('t') + tiron('b') + `<text data-r="radio" class="g" text-anchor="middle">Radio</text><text data-r="cubito" class="g" text-anchor="middle">Cúbito</text>`;
}
// frena: el bíceps trabaja pero se alarga
function moverRotulos(v, g, m, frena) {
  const q = p => { const a = gira(p, g); return [a[0] + OX, a[1] + OY]; }, r = g * Math.PI / 180, nx = Math.cos(r), ny = -Math.sin(r);
  const lado = (y, d, s, w) => { const p = q([0, y]), k = d + w * Math.abs(nx) + 8 * Math.abs(ny); return { x: n(p[0] + s * nx * k), y: n(p[1] + s * ny * k + 5) }; };
  const fin = v.puno, l = Math.hypot(fin[0] - GANCHO[0], fin[1] - GANCHO[1] - 12), w = mix(9, 5, acota((l - 150) / 260, 0, 1));
  const liga = `M${GANCHO[0]} ${GANCHO[1] + 12}L${n(fin[0])} ${n(fin[1])}`;
  const flecha = (x, y, k, a) => { const h = 34; return { [k + 'f']: { opacity: n(a) }, [k + 'fb']: { d: `M${n(x)} ${n(y)}V${n(y - h)}` }, [k + 'fl']: { d: `M${n(x)} ${n(y)}V${n(y - h)}` }, [k + 'fp']: { transform: `translate(${n(x)} ${n(y - h - 4)})` } }; };
  const at = v.t.en(40), tg = v.t.larga.en(.3, .5), gt = `M80 178H92L${n(tg[0] + OX)} ${n(tg[1] + OY)}`;
  return {
    ligaB: { d: liga, 'stroke-width': n(w + 3) }, ligaC: { d: liga, 'stroke-width': n(w) },
    tg: { d: gt }, tgb: { d: gt },
    ...flecha(at[0] + OX - 38, at[1] + OY + 26, 't', acota(m * 2 - 1, 0, 1)), ...flecha(238, mix(292, 188, v.c), 'b', acota(1 - m * 2, 0, 1)),
    ton: { opacity: n(acota(m * 2 - 1, 0, 1)) }, toff: { opacity: n(acota(1 - m * 2, 0, 1)) }, bon: { opacity: n(acota(1 - m * 2, 0, 1)) }, boff: { opacity: n(acota(m * 2 - 1, 0, 1)) },
    btxt: { texto: frena ? 'Frena' : 'Trabaja' },
    radio: lado(mix(42, 118, v.c), mix(32, 24, v.c), 1, 20), cubito: lado(mix(112, 92, v.c), 32, -1, 23)
  };
}

// ---- Personas de la secuencia: mismos músculos que la lámina, a escala ----
const musculos = () => `<g data-a="t">${carne('tlarga', 'rojo2', 3, false)}${carne('tlateral', 'rojo', 3, false)}</g><path data-m="ttendon" fill="var(--tendon)" ${trazo} stroke-width="2.6"/><g data-a="b">${carne('bcorta', 'rojo2', 3, false)}</g><path data-m="btendon" fill="var(--tendon)" ${trazo} stroke-width="2.4"/><g data-a="b">${carne('blarga', 'rojo', 3, false)}</g>`;
// De pie con la bolsa del mandado (hombro en 0,0; piso en PISO)
const PISO = 860, CUERPO = {
  tronco: curva([[36, -58], [50, -69], [68, -70], [78, -75], [82, -86], [79, -94], [84, -99], [83, -105], [87, -110], [84, -117], [88, -122], [98, -126], [96, -133], [88, -146], [84, -158], [86, -170], [80, -192], [62, -211], [34, -220], [2, -216], [-22, -198], [-34, -172], [-33, -146], [-25, -122], [-20, -98], [-22, -74], [-34, -50], [-60, -26], [-80, 10], [-88, 60], [-80, 120], [-64, 180], [-60, 215], [-74, 250], [-92, 285], [-80, 350], [0, 360], [74, 345], [80, 300], [78, 250], [74, 200], [80, 150], [92, 100], [92, 62], [74, 20], [48, -14], [36, -36]], true),
  short: curva([[-68, 232], [-88, 270], [-96, 306], [-92, 350], [-84, 400], [-76, 452], [-20, 462], [50, 452], [74, 400], [82, 340], [80, 280], [77, 236], [0, 246]], true),
  pierna: curva([[-76, 420], [-62, 500], [-44, 570], [-40, 612], [-50, 660], [-44, 724], [-28, 780], [-24, 812], [18, 812], [20, 780], [26, 724], [34, 660], [36, 604], [42, 560], [50, 500], [58, 420]], true)
};
function parado() {
  const o = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"', l = 'fill="none" stroke="var(--hueso3)" stroke-width="2.8" stroke-linecap="round"';
  const zapato = f => `<g transform="translate(0 ${PISO})"><path d="${ZAPATO}" fill="var(--${f})" ${o} stroke-width="3.8"/><path d="M-38 -12L78 -12" ${l}/></g>`;
  return `<g transform="translate(16 -3)"><path d="${CUERPO.pierna}" fill="var(--hueso2)" ${o} stroke-width="3.8"/>${zapato('ropa2')}<path d="${CUERPO.short}" fill="var(--ropa2)" ${o} stroke-width="3.8"/></g><path d="${CUERPO.pierna}" fill="var(--cuerpo)" ${o} stroke-width="3.8"/>${zapato('ropa')}
<path d="M-32 596C-18 606 0 608 20 598" ${l}/>
<path d="${CUERPO.tronco}" fill="var(--cuerpo)" ${o} stroke-width="3.4"/>
<path d="M0 -112C-6 -78 8 -44 34 -26M20 -140C14 -150 4 -148 3 -138C2 -128 8 -116 14 -116C20 -117 18 -126 22 -130M13 -136C9 -138 8 -132 12 -128M30 -104C44 -92 56 -84 70 -80M72 -152L82 -153M74 -104L84 -105" ${l}/>
<path d="M92 84C78 104 62 106 50 96M58 128C66 140 66 156 60 168M56 172C64 184 64 200 60 212M-70 70C-58 110 -54 150 -56 190" ${l}/>
<path d="${CUERPO.short}" fill="var(--ropa)" ${o} stroke-width="3.4"/><path d="M-90 300C-60 330 -30 336 0 330M-10 452C-6 420 0 390 14 366" fill="none" stroke="var(--ropa2)" stroke-width="2.6" stroke-linecap="round"/>
<g data-m="cuelga"><path d="M-3 0C-14 26 -30 44 -34 66M3 0C14 26 30 44 34 66" fill="none" stroke="var(--tinta)" stroke-width="8"/><path d="M-3 0C-14 26 -30 44 -34 66M3 0C14 26 30 44 34 66" fill="none" stroke="var(--bolsa2)" stroke-width="3.6"/>
<path d="M14 66C10 40 16 26 24 14C32 26 36 44 32 66ZM26 68C30 48 42 36 54 34C54 48 48 60 42 70Z" fill="var(--hoja)" ${o} stroke-width="3"/><path d="M-44 70C-52 44 -46 22 -34 20C-20 20 -14 44 -16 70Z" fill="var(--pan)" ${o} stroke-width="3"/><path d="M-42 44L-28 38M-40 56L-22 49" ${l}/>
<path d="M-52 62L52 62C58 100 60 140 56 176C30 184 -30 184 -56 176C-60 140 -58 100 -52 62Z" fill="var(--bolsa)" ${o} stroke-width="3.4"/><path d="M-56 96C-20 102 20 102 56 96M-58 136C-20 143 20 143 58 136" fill="none" stroke="var(--bolsa2)" stroke-width="7"/></g>
<path data-m="piel" fill="var(--cuerpo)" ${o} stroke-width="3.8"/>
<g data-m="giro3"><path d="M20 90C22 120 16 146 8 160M-14 70C-14 100 -10 130 -4 156" ${l}/>${mano('var(--cuerpo)', 'var(--tinta)', 3)}</g>
${musculos()}`;
}
// Se levanta de la silla empujando con las manos: los pies y la muñeca no se mueven;
// suben el hombro y la cadera, y el ángulo del codo sale de esas distancias.
const ZAPATO = 'M-30 -62C-36 -40 -40 -20 -38 -2L78 -2C82 -18 66 -28 48 -34C36 -40 28 -52 24 -64Z';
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
  const b = cuerpo(k), v = valores(b.g, 1), d = {}, L = p => p.map(q => suma(rota(q, b.lean), b.S));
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
  // brazo en su propio marco: hombro en 0,0; luego gira completo
  const at = [.2, .4, .6, .8].map(s => { const p = v.t.larga.en(0, s); return [p[0] - 11, p[1]]; }), fr = [.93, .75, .55, .35].map(s => { const p = v.b.corta.frente(s); return [p[0] + 9, p[1]]; });
  d.brazo = curva([[-4, -50], [26, -40], [48, -10], ...fr.reverse(), [34, 196], [36, 212], [26, 228], [6, 233], [-14, 227], [-28, 208], [-30, 188], ...at.reverse(), [-44, 34], [-42, 0], [-28, -36]], true);
  d.ante = tubo([[-2, -4, 26], [2, 14, 29], [5, 44, 32], [5, 76, 29], [2, 114, 23], [1, 146, 18], [2, 164, 14]].map(q => [...gira([q[0], q[1]], b.g), q[2]]));
  return { d: { ...v.d, ...d }, tr: { marco: `translate(${n(b.S[0])} ${n(b.S[1])}) rotate(${n(b.alfa)}) translate(${-CODO[0]} 0)` }, g: b.g };
}
function sentado() {
  const o = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"', l = 'fill="none" stroke="var(--hueso3)" stroke-width="2.8" stroke-linecap="round"';
  // piezas del mismo color sin costura: primero todos los bordes, luego todos los rellenos
  const une = (col, ...k) => k.map(x => `<path data-m="${x}" fill="none" ${o} stroke-width="7.6"/>`).join('') + k.map(x => `<path data-m="${x}" fill="var(--${col})"/>`).join('');
  const pie = f => `<path d="${ZAPATO}" fill="var(--${f})" ${o} stroke-width="3.8"/><path d="M-38 -12L78 -12" ${l}/>`;
  return `${SILLA.atras}<path d="${SILLA.respaldo}" fill="var(--madera)" ${o} stroke-width="3.8"/>
<g transform="translate(22 -3)">${une('hueso2', 'pierna')}${pie('ropa2')}${une('ropa2', 'shortL')}</g>
<path d="${SILLA.asiento}" fill="var(--cojin)" ${o} stroke-width="3.8"/>
<path data-m="tronco" fill="var(--cuerpo)" ${o} stroke-width="3.8"/><path data-m="cara" ${l}/><path data-m="pecho" ${l}/>
${une('cuerpo', 'muslo', 'pierna')}<path data-m="rodilla" ${l}/>${pie('ropa')}${une('ropa', 'faldon', 'short')}
<path d="M-58 -434L-40 -2" stroke="var(--tinta)" stroke-width="24"/><path d="M-58 -434L-40 -5" stroke="var(--madera2)" stroke-width="16.5"/><path d="${SILLA.brazo}" fill="var(--madera)" ${o} stroke-width="3.8"/>
<g data-m="marco">${une('cuerpo', 'brazo', 'ante')}${musculos()}</g>
<g transform="translate(${MUNECA[0]} ${MUNECA[1]})"><path d="${APOYO.forma}" fill="var(--cuerpo)"/><path d="${APOYO.borde}" fill="none" ${o} stroke-width="3.8"/><path d="${APOYO.lineas}" ${l}/></g>`;
}


// ---- Tiempos ----
const rampa = (t, a, b) => suave(acota((t - a) / (b - a), 0, 1));
// Cada ciclo dice c (0 estirado … 1 doblado), m (quién trabaja) y baja (si va estirando)
const CICLOS = {
  turno: { dura: 8.4, en: t => ({ c: rampa(t, .9, 2.9) - rampa(t, 5.1, 7.1), m: t < 3.7 || t >= 7.9 ? 0 : 1, baja: t >= 3.7 && t < 7.9 }) },
  lento: { dura: 7.6, en: t => ({ c: rampa(t, .5, 2) - rampa(t, 2.9, 6.7), m: 0, baja: t >= 2.7 && t < 7.4 }) }
};
// La secuencia es un relevo: cada persona hace su tramo y vuelve a su lugar mientras sigue la otra
const RELEVO = [0, 3.1, 7, 10.2];
function estadoGesto(t) {
  t %= RELEVO[3];
  const vuelta = i => { const fin = RELEVO[i + 1], d = (t - fin + RELEVO[3]) % RELEVO[3]; return 1 - rampa(d, .1, 1.3); };
  return [0, 1, 2].map(i => {
    const activa = t >= RELEVO[i] && t < RELEVO[i + 1], d = t - RELEVO[i], k = activa ? rampa(d, .35, i === 1 ? 3.1 : 2) : vuelta(i);
    return { activa, flecha: activa ? 1 : 0, k };
  });
}
const poseGesto = (i, k) => i === 2 ? valoresFig(k) : valores(i ? mix(112, 12, k) : mix(12, 112, k), 0);
function gestoMarco() {
  const E = .297, Y = 326, flecha = (d, x, y, a) => `<g class="fl"><path d="${d}" fill="none" stroke="var(--fondo)" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--rojo)" stroke-width="13" stroke-linecap="round"/><path d="M-21 11L0 -28L21 11Z" transform="translate(${x} ${y}) rotate(${a})" fill="var(--rojo)" stroke="var(--rojo)" stroke-width="6" stroke-linejoin="round"/></g>`;
  const fig = (x, y, s) => `<g class="fig" transform="translate(${x} ${y}) scale(${E})">${s}</g>`;
  return '<path d="M0 326H390" stroke="var(--linea)" stroke-width="1.5"/>'
    + fig(36, n(Y - PISO * E), parado() + flecha('M302 170V64', 302, 58, 0))
    + fig(164, n(Y - PISO * E), parado() + flecha('M302 64V170', 302, 176, 180))
    + fig(364, Y, sentado() + flecha('M58 -620L58 -740', 58, -748, 0));
}

const css = `:host{display:block;
--fondo:light-dark(#fff,#14171b);--texto:light-dark(#1f2327,#eef0f2);--texto2:light-dark(#555d65,#b3bac1);--linea:light-dark(#d9dde1,#343a41);
--tinta:light-dark(#23272c,#07090b);--hueso:light-dark(#e6e8ea,#d9dcdf);--hueso2:light-dark(#c9cdd1,#aeb4ba);--hueso3:light-dark(#8d949b,#747c84);
--piel:light-dark(#f6eeea,#2c2725);--piel2:light-dark(#d9c8c0,#5e4f48);--piel3:light-dark(#a58d83,#c0a69b);
--rojo:#cf4a3f;--rojo2:#c03f36;--rojo3:#7d1f1b;--fibra:#7d1f1b;--luz:#f2a596;--tendon:#f7ecd9;--tendon2:#c9b48f;
--azul:light-dark(#3157d0,#5b7ff0);--verde:light-dark(#2a8750,#3aa566);--azulb:#3157d0;--verdeb:#25794a;
--cuerpo:light-dark(#e3e5e8,#c3c8cd);--ropa:light-dark(#aeb4ba,#7f878f);--ropa2:light-dark(#838b93,#5c646c);--bolsa:#efb93f;--bolsa2:#d9772b;--pan:#d9a566;--hoja:#8fae5d;--pesa:light-dark(#4a5560,#6b7783);--pesa2:light-dark(#93a0ab,#aab5bf);--liga:light-dark(#1f8f8a,#2fa8a2);--rojob:#b93a30;--madera:light-dark(#e2b678,#c99a5c);--madera2:light-dark(#c08f50,#94682f);--cojin:light-dark(#5f8f96,#4c7a81)}
*{box-sizing:border-box;min-width:0}
.hoja{margin:0;background:var(--fondo);color:var(--texto);font:400 18px/1.45 "Alegreya Sans","Segoe UI",Roboto,sans-serif;overflow-x:clip}
main{max-width:1000px;margin:auto;padding:18px 18px 40px}
h1{font-size:clamp(34px,9.5vw,52px);line-height:1.02;font-weight:800;margin:0;letter-spacing:-.01em}
.latin{font-style:italic;font-size:20px;color:var(--texto2);margin:3px 0 0}
h2{font-size:26px;line-height:1.1;font-weight:800;margin:0 0 8px}
p{margin:0 0 12px;max-width:62ch}
svg{display:block;width:100%;height:auto;overflow:visible}
svg text{font-family:inherit;fill:var(--texto);font-size:18px}
svg .f{font-weight:800;font-size:22px}svg .g,svg .s{fill:var(--texto2);font-size:17.5px}svg .t{fill:#fff;font-weight:700;font-size:17.5px}
.lamina{margin:0 -10px}
.mando{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;align-items:center;margin:2px 0 22px}
button{width:52px;height:52px;border-radius:50%;border:0;background:var(--texto);color:var(--fondo);display:grid;place-items:center;cursor:pointer;touch-action:manipulation}
button svg{width:22px;height:22px}
:focus-visible{outline:3px solid var(--azul);outline-offset:3px;border-radius:8px}button:focus-visible{border-radius:50%}
.mando label{font-weight:700;display:block}
input[type=range]{width:100%;height:44px;margin:0;accent-color:var(--rojo);cursor:pointer;touch-action:pan-y}
#estado{grid-column:1/-1;font-size:19px;font-weight:500;margin:0;min-height:2.9em}
ul{list-style:none;margin:0 0 30px;padding:0}
li{padding:10px 0;border-top:1px solid var(--linea)}
li b{display:block;font-size:20px;line-height:1.2}
.pasos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:8px 0 30px;padding:0;border:0;font-size:16.5px;line-height:1.25}
.pasos div{border-top:4px solid var(--linea);padding-top:8px;transition:border-color .3s}
.pasos div.on{border-color:var(--rojo)}
.pasos b{display:block;font-size:19px}
.pie{font-size:15px;color:var(--texto2);border-top:1px solid var(--linea);padding-top:14px}
.pie a{color:inherit}
.fig{transition:opacity .35s}
.modo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;background:light-dark(#eceef0,#23282e);border-radius:26px;padding:4px;margin:16px 0 2px}
.modo button{width:auto;height:46px;border-radius:23px;background:none;color:var(--texto);font-family:inherit;font-weight:700;font-size:18px;line-height:1;padding:0 6px}
.modo button[aria-pressed=true]{background:var(--texto);color:var(--fondo)}
.modo button:focus-visible{border-radius:23px}
@media(max-width:359px){.modo button{font-size:17px;padding:0 2px}.pasos{gap:8px;font-size:16px}.pasos b{font-size:17px}}
@media(min-width:820px){.dos{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:44px;align-items:center}.lamina{max-width:480px}}`;
const html = `<div class="hoja"><main id="bt">
<h1>Bíceps y tríceps</h1>
<p class="latin">Músculos antagonistas</p>
<div class="dos">
<div>
<div class="modo" role="group" aria-label="Qué movimiento ver">
<button type="button" data-modo="turno" aria-pressed="true">Se turnan</button>
<button type="button" data-modo="lento" aria-pressed="false">Bajar despacio</button>
</div>
<div class="lamina"><svg data-p="lamina" viewBox="0 0 400 612" role="img" aria-label="Brazo derecho visto desde afuera, con el bíceps adelante y el tríceps atrás. Al doblar el codo con una pesa trabaja el bíceps y el tríceps se relaja. Al estirarlo contra una liga trabaja el tríceps y el bíceps se relaja."></svg></div>
<div class="mando">
<button type="button" data-p="play" aria-label="Pausar"></button>
<div><label for="bt-codo">Dobla y estira el codo tú</label><input id="bt-codo" data-p="codo" type="range" min="0" max="100" step="0.5" value="0"></div>
<p id="estado" data-p="estado"></p>
</div>
</div>
<div>
<p>Los músculos solo jalan, no empujan. Por eso van en pareja: uno dobla el codo y el otro lo estira.</p>
<ul>
<li><b>El bíceps va adelante</b>Jala el radio y dobla el codo.</li>
<li><b>El tríceps va atrás</b>Jala la punta del cúbito y estira el codo.</li>
<li><b>Si uno se acorta, el otro se alarga</b>Hacen lo contrario, y por eso se llaman antagonistas.</li>
<li><b>Al bajar despacio sigue el bíceps</b>El codo se estira, pero la que jala hacia abajo es la pesa. El bíceps se alarga mientras la frena.</li>
</ul>
</div>
</div>
<h2>En tu día</h2>
<svg data-p="gesto" viewBox="0 0 390 330" role="img" aria-label="Tres gestos: una persona sube la bolsa del mandado con el bíceps, la baja despacio frenando con el bíceps y se levanta de la silla empujando con el tríceps."></svg>
<div class="pasos" data-p="pasos"><div><b>Subes la bolsa</b>El bíceps se acorta.</div><div><b>La bajas despacio</b>El bíceps se alarga y frena.</div><div><b>Empujas la silla</b>Ahora le toca al tríceps.</div></div>
<p class="pie">Brazo derecho, visto por su lado externo. En verde, el hueso de donde jala cada músculo. Es un esquema: faltan otros músculos, como el braquial, que es el que más dobla el codo, y el abultamiento está exagerado. El músculo que se relaja no siempre se apaga del todo: también ayuda a controlar el movimiento. Al levantarte, las piernas también empujan.<br><br>Revisado en
<a target="_blank" rel="noopener" href="https://openstax.org/books/anatomy-and-physiology/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems">OpenStax</a>,
<a target="_blank" rel="noopener" href="https://www.open.edu/openlearncreate/mod/oucontent/view.php?id=64789&amp;section=9.1">The Open University</a>,
<a target="_blank" rel="noopener" href="https://uen.pressbooks.pub/anatomyphysiology/?p=1692">Utah Education Network</a> y
<a target="_blank" rel="noopener" href="https://learning.medicine.wsu.edu/gross-anatomy/textbook/10-arm/arm">Washington State University</a>. Bajar despacio, en
<a target="_blank" rel="noopener" href="https://muscle.ucsd.edu/refs/musintro/contractions.shtml">UC San Diego</a> y
<a target="_blank" rel="noopener" href="https://www.kenhub.com/es/library/fisiologia/contraccion-muscular-excentrica">Kenhub</a>.</p>
</main></div>`;
function abre(raiz) {

// ---- Página: todo vive dentro de la raíz que recibe, sin tocar la dirección ni el historial ----
function montar(raiz) {
  const $ = k => raiz.querySelector(`[data-p=${k}]`), lam = $('lamina'), ges = $('gesto'), codo = $('codo'), play = $('play'), estado = $('estado'), pasos = [...$('pasos').children], modos = [...raiz.querySelectorAll('[data-modo]')];
  lam.innerHTML = laminaPrincipal() + rotulos();
  ges.innerHTML = gestoMarco();
  const partes = r => [...r.querySelectorAll('[data-m]')].map(e => [e, e.dataset.m]);
  const pinta = (lista, v) => { for (const [e, k] of lista) if (v.d[k] != null) e.setAttribute('d', v.d[k]); else if (v.tr[k] != null) e.setAttribute('transform', v.tr[k]); };
  const colorea = (r, m) => r.querySelectorAll('[data-a]').forEach(e => { const t = tinte(e.dataset.a === 'b' ? 1 - m : m); for (const k in t) e.style.setProperty('--' + k, t[k]); });
  const pl = partes(lam), rot = Object.fromEntries([...lam.querySelectorAll('[data-r]')].map(e => [e.dataset.r, e])), cosa = Object.fromEntries([...lam.querySelectorAll('[data-o]')].map(e => [e.dataset.o, e]));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let modo = 'turno', c = 0, m = 0, meta = 0, baja = false, hecho = '', dicho = '';
  // c: cuánto está doblado; m va hacia meta: 0 trabaja el bíceps, 1 el tríceps
  function dibuja() {
    const clave = c.toFixed(4) + m.toFixed(3) + baja + modo;
    if (clave === hecho) return;
    hecho = clave;
    const g = mix(ANG[0], ANG[1], c), s = suave(m), v = valores(g, s), r = moverRotulos(v, g, s, modo === 'lento' && baja);
    pinta(pl, v); colorea(lam, s);
    for (const k in r) for (const a in r[k]) a === 'texto' ? rot[k].textContent !== r[k][a] && (rot[k].textContent = r[k][a]) : rot[k].setAttribute(a, r[k][a]);
    cosa.pesa.setAttribute('opacity', n(acota(1 - s * 2, 0, 1))); cosa.liga.setAttribute('opacity', n(acota(s * 2 - 1, 0, 1)));
    const t = modo === 'lento' ? (baja ? 'La bajas despacio: el bíceps se alarga y frena.' : 'Subes la pesa: el bíceps se acorta.')
      : meta ? 'Estiras contra la liga: el tríceps se acorta y el bíceps se alarga.' : 'Doblas con la pesa: el bíceps se acorta y el tríceps se alarga.';
    if (t !== dicho) estado.textContent = dicho = t;
  }
  const ICONO = { si: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 3h4v16H5zM13 3h4v16h-4z" fill="currentColor"/></svg>', no: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M6 2.5v17L19.5 11z" fill="currentColor"/></svg>' };
  let anda = !quieto, reloj = 0, reloj2 = 0, antes = 0;
  const boton = () => { play.innerHTML = anda ? ICONO.si : ICONO.no; play.setAttribute('aria-label', anda ? 'Pausar' : 'Reproducir'); };
  // momento del ciclo que se parece más a como quedó el brazo, para seguir sin brinco
  function momento() { const k = CICLOS[modo]; let mejor = 0, dif = 9; for (let t = 0; t < k.dura; t += .02) { const e = k.en(t), d = Math.abs(e.c - c) + (e.baja === baja ? 0 : .5); if (d < dif) { dif = d; mejor = t; } } return mejor; }
  play.onclick = () => { anda = !anda; if (anda) reloj = momento(); boton(); };
  modos.forEach(b => b.onclick = () => {
    modo = b.dataset.modo; modos.forEach(x => x.setAttribute('aria-pressed', x === b));
    if (modo === 'lento') meta = 0; else meta = baja ? 1 : 0;
    if (!quieto) anda = true;
    reloj = momento(); boton();
  });
  // con el dedo: hacia un lado dobla, hacia el otro estira
  codo.oninput = () => {
    anda = false; boton();
    const x = codo.value / 100;
    if (Math.abs(x - c) > .004) { baja = x < c; meta = modo === 'turno' && baja ? 1 : 0; }
    c = x; if (quieto) m = meta; dibuja();
  };
  // cada persona usa los mismos músculos que la lámina
  const gente = [...ges.querySelectorAll('.fig')].map(e => ({ e, p: partes(e), flecha: e.querySelector('.fl'), pose: null }));
  gente.forEach((f, i) => colorea(f.e, i === 2 ? 1 : 0));
  function gesto(t) {
    estadoGesto(t).forEach((s, i) => {
      const f = gente[i];
      f.e.style.opacity = s.activa ? 1 : .42; f.flecha.setAttribute('opacity', s.flecha);
      pasos[i].classList.toggle('on', s.activa);
      if (f.pose === s.k) return;
      f.pose = s.k; pinta(f.p, poseGesto(i, s.k));
    });
  }
  const visto = new Map([[lam, true], [ges, true]]);
  const mira = new IntersectionObserver(x => x.forEach(i => visto.set(i.target, i.isIntersecting)));
  mira.observe(lam); mira.observe(ges);
  function cuadro(ahora) {
    const dt = Math.min(.05, (ahora - antes) / 1000 || 0); antes = ahora;
    if (visto.get(lam)) {
      if (anda) { reloj = (reloj + dt) % CICLOS[modo].dura; const e = CICLOS[modo].en(reloj); c = e.c; meta = e.m; baja = e.baja; codo.value = c * 100; }
      if (m !== meta) m = quieto ? meta : m < meta ? Math.min(meta, m + dt * 1.8) : Math.max(meta, m - dt * 1.8);
      dibuja();
    }
    if (!quieto && visto.get(ges)) { reloj2 += dt; gesto(reloj2); }
    requestAnimationFrame(cuadro);
  }
  boton();
  if (quieto) { c = .6; codo.value = 60; gente.forEach((f, i) => pinta(f.p, poseGesto(i, [.75, .5, .8][i]))); } else gesto(0);
  dibuja();
  requestAnimationFrame(cuadro);
}
montar(raiz.querySelector('main'));
}
(window.LAMINAS = window.LAMINAS || {})['biceps-triceps'] = { css, html, abre, mini: { vb: '40 0 360 567', marco: laminaPrincipal, prepara: svg => {
  const q = a => [...svg.querySelectorAll('[' + a + ']')], p = q('data-m'), r = q('data-r'), o = Object.fromEntries(q('data-o').map(e => [e.dataset.o, e])), a = q('data-a');
  return t => {
    t %= CICLOS.turno.dura;
    const c = CICLOS.turno.en(t).c, m = rampa(t, 3.7, 4.3) - rampa(t, 7.8, 8.4), g = mix(ANG[0], ANG[1], c), v = valores(g, m), h = moverRotulos(v, g, m, false);
    for (const e of p) { const k = e.dataset.m; if (v.d[k] != null) e.setAttribute('d', v.d[k]); else if (v.tr[k] != null) e.setAttribute('transform', v.tr[k]); }
    for (const e of r) for (const x in h[e.dataset.r]) if (x !== 'texto') e.setAttribute(x, h[e.dataset.r][x]);
    for (const e of a) { const w = tinte(e.dataset.a === 'b' ? 1 - m : m); for (const k in w) e.style.setProperty('--' + k, w[k]); }
    o.pesa.setAttribute('opacity', acota(1 - m * 2, 0, 1)); o.liga.setAttribute('opacity', acota(m * 2 - 1, 0, 1));
  };
} } };
})();
