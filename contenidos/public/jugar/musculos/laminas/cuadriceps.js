/* Lámina "cuadriceps". La genera arma.js a partir de su carpeta; los cambios se hacen allá. */
(() => {
/* ARTE: funciones puras. Entra un ángulo, sale el dibujo. Unidades: 1 cm ≈ 5.1 u.
   Vista de la lámina: pierna derecha desde el frente y girada unos 45° hacia su lado externo.
   Lo externo y lo de atrás quedan a la izquierda; el frente y lo interno, a la derecha.
   Origen de coordenadas: centro de la cadera. La rodilla está en (0, 225). */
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


// Ángulo de la rodilla: [doblada, estirada]. El cuádriceps la lleva del primero al segundo.
const ANG = [90, 3];
// Un punto de la pierna: [hacia el frente, hacia el pie, hacia afuera], medido desde la rodilla.
const OBLICUA = { c: .67, s: -.74, eje: [0, 225] }, PERFIL = { c: 1, s: 0, eje: [0, 225] };
const pro = ([z, y, x = 0], v) => [v.eje[0] + z * v.c + x * v.s, v.eje[1] + y];
function gira([z, y, x = 0], g, v) {
  const r = g * Math.PI / 180, s = Math.sin(r), c = Math.cos(r);
  return pro([z * c - y * s, z * s + y * c, x], v);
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

// Cabeza penada: las fibras van del origen (a0 borde externo, a1 borde interno) al canto del tendón (t0 abajo, t1 arriba).
// k: cuánto del abultamiento va arriba y cuánto abajo
function penada({ a0, a1, t0, t1, b0, b1, fibras, semilla, k = [.9, 1.1] }) {
  const en = (s, t) => {
    const A = mix2(a0, a1, s), T = mix2(t0, t1, s), L = Math.hypot(T[0] - A[0], T[1] - A[1]), b = mix(b0, b1, s ** .8);
    return cubica(A, [A[0] + b * k[0], A[1] + L * .28], [T[0] + b * k[1], T[1] - L * .34], T, t);
  };
  const lado = (s, a, b, m = 9) => Array.from({ length: m + 1 }, (_, i) => en(s, mix(a, b, i / m)));
  const canto = (t, a, b, m = 4) => Array.from({ length: m - 1 }, (_, i) => en(mix(a, b, (i + 1) / m), t));
  const franja = (s0, s1, a, b) => { const p = [], q = []; for (let j = 0; j <= 8; j++) { const t = mix(a, b, j / 8), h = Math.sin(Math.PI * j / 8) * (s1 - s0) / 2, m = (s0 + s1) / 2; p.push(en(m - h, t)); q.unshift(en(m + h, t)); } return curva(p.concat(q), true); };
  let hilos = '';
  for (let i = 1; i < fibras; i++) { const z = azar(i, semilla); hilos += curva(lado(i / fibras, .04 + .1 * z, .99 - .1 * ((z * 7) % 1), 6)); }
  return { forma: curva([...lado(0, 0, 1), ...canto(1, 0, 1), ...lado(1, 1, 0), ...canto(0, 1, 0, 3)], true), hilos, luz: franja(.12, .42, .12, .78), sombra: curva([...lado(.72, .04, .97), ...lado(1, .97, .04)], true), en };
}
// Huso: vientre alrededor de un eje curvo, para el recto femoral y el vasto intermedio
function huso({ A, B, comba, ancho, base = 5, fin = 5, pico = 1, fibras, semilla }) {
  const C = [(A[0] + B[0]) / 2 + comba, (A[1] + B[1]) / 2];
  const eje = t => [0, 1].map(i => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * C[i] + t * t * B[i]);
  const en = (s, t) => {
    const e = eje(t), a = eje(Math.max(0, t - .02)), b = eje(Math.min(1, t + .02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const w = mix(base, fin, t) + ancho * Math.max(0, Math.sin(Math.PI * t ** pico)) ** .85, d = (s - .5) * w;
    return [e[0] + (b[1] - a[1]) / l * d, e[1] - (b[0] - a[0]) / l * d];
  };
  const borde = (s, a = 0, b = 1, m = 12) => Array.from({ length: m + 1 }, (_, i) => en(s, mix(a, b, i / m)));
  let hilos = '';
  // fibras en pluma: salen de la línea media y se abren un poco hacia los bordes
  for (let i = 1; i < fibras; i++) { const s = i / fibras, z = azar(i, semilla), p = []; for (let j = 0; j <= 6; j++) p.push(en(mix(.5 + (s - .5) * .72, s, j / 6), mix(.07 + .12 * z, .96 - .1 * ((z * 7) % 1), j / 6))); hilos += curva(p); }
  return {
    forma: curva([...borde(0), ...borde(1).reverse()], true), hilos, en,
    luz: curva([.2, .35, .5, .65, .8].map(t => en(.62, t)).concat([.8, .65, .5, .35, .2].map(t => en(.84, t))), true),
    sombra: curva([...borde(0), ...borde(.24).reverse()], true),
    punta: curva([...borde(0, 0, .12, 3), en(.25, .17), en(.5, .24), en(.75, .17), ...borde(1, 0, .12, 3).reverse()], true)
  };
}

// ---- Rótula y tendón ----
// El ligamento rotuliano mide siempre lo mismo: al doblar, la tibia se lleva la rótula y la rótula se lleva al tendón.
const TUBER = [24, 38], LIG = 47.9, LIMITE = -30 * Math.PI / 180;
function rotula(g) {
  const r = mix(31, 25, g / 90), D = Math.hypot(...TUBER);
  const a = Math.atan2(TUBER[1], TUBER[0]) + g * Math.PI / 180 - Math.acos((r * r + D * D - LIG * LIG) / (2 * r * D));
  const arco = Math.max(0, (a - LIMITE) * r), b = Math.min(a, LIMITE), Q = [r * Math.cos(b), r * Math.sin(b)];
  const d = [20 - Q[0], -150 - Q[1]], l = Math.hypot(...d);
  // punto a una distancia s por encima del centro de la rótula: rodea el fémur y luego sube derecho por el frente
  const en = s => {
    if (s < 0) { const t = [-Math.sin(a), Math.cos(a)]; return [r * Math.cos(a) - t[0] * s, r * Math.sin(a) - t[1] * s]; }
    return s < arco ? [r * Math.cos(a - s / r), r * Math.sin(a - s / r)] : [Q[0] + d[0] / l * (s - arco), Q[1] + d[1] / l * (s - arco)];
  };
  return { arco, p: (s, x, v) => pro([...en(s), x], v) };
}
const REPOSO = rotula(ANG[0]).arco;
// Todo lo que cambia con el ángulo
function cuadriceps(g, vista) {
  const R = rotula(g), corre = REPOSO - R.arco, gordo = (1 + corre / 105) ** 1.75, perfil = vista === PERFIL, p = (s, x) => R.p(s, x, vista);
  const recto = huso(perfil
    ? { A: [22, -20], B: p(40, 0), comba: 6 * gordo, ancho: 17 * gordo, base: 5, fin: 7, pico: .95, fibras: 5, semilla: 2 }
    : { A: [22, -20], B: p(40, 0), comba: 5 + 6 * gordo, ancho: 23 * gordo ** .8, base: 6, fin: 9, pico: .92, fibras: 11, semilla: 2 });
  const lateral = penada(perfil
    ? { a0: [-20, 18], a1: [8, 6], t0: p(9, 0), t1: p(92, 0), b0: -17 * gordo, b1: 12, fibras: 7, semilla: 8, k: [.9, .9] }
    : { a0: [-37, 20], a1: [-15, 20], t0: p(5, 12), t1: p(92, -2), b0: -17 * gordo, b1: 17, fibras: 15, semilla: 8, k: [.75, 1.25] });
  const medial = perfil ? null : penada({ a0: [-2, 74], a1: [-9, 40], t0: p(-1, -13), t1: p(70, -3), b0: 23 * gordo ** .9, b1: 8, fibras: 13, semilla: 5, k: [.55, 1.35] });
  const inter = perfil ? null : huso({ A: [-20, 44], B: p(16, 0), comba: 3 + 3 * gordo, ancho: 21 * gordo ** .8, base: 12, fin: 12, pico: 1.15, fibras: 12, semilla: 4 });
  const lados = [], otro = [];
  for (const s of [10, 16, 22, 30, 39, 48, 57]) { const w = mix(11, 4.5, (s - 10) / 47); lados.push(p(s, w)); otro.unshift(p(s, -w)); }
  const tendon = curva([...lados, p(84, 0), ...otro], true);
  const vetas = [-.5, 0, .5].map(k => curva([14, 26, 40, 58 - Math.abs(k) * 12].map(s => p(s, k * mix(18, 9, s / 60))))).join('');
  const hueso = tubo([[15, 8], [9, 11.4], [1, 12.6], [-7, 10], [-13, 6.4], [-16, 3.6]].map(([s, w]) => [...p(s, 0), w * (perfil ? .82 : 1)]));
  // ligamento: de la punta de la rótula a la tuberosidad de la tibia
  const t = (y, x) => gira([TUBER[0], TUBER[1] + y, x], g, vista), b = perfil ? 5 : 0;
  const lig = perfil ? tubo([p(-8, 0), p(-14, 0), t(0, 0), t(6, 0)].map(q => [...q, 5.5])) : curva([p(-11, 8), p(-17, 6.5), t(2, 6), t(8, 4), t(8, -4), t(2, -6), p(-17, -6.5), p(-11, -8)], true);
  const ligV = [-.4, .4].map(k => curva([p(-15, 6 * k), t(1, 6 * k)])).join('');
  return { recto, lateral, medial, inter, tendon, vetas, hueso, lig, ligV, corre, gordo, p };
}

// ---- Huesos de la lámina ----
const HUESO = {
  coxal: curva([[24, -8], [28, -18], [26, -27], [20, -32], [19, -40], [27, -50], [27, -58], [18, -68], [0, -79], [-22, -86], [-44, -82], [-60, -67], [-65, -52], [-55, -43], [-45, -32], [-32, -24], [-24, -8], [-20, 20], [-14, 42], [-4, 53], [8, 50], [18, 42], [34, 41], [50, 38], [58, 26], [55, 12], [42, 4]], true),
  femur: curva([[0, -14], [9, -11], [14, -2], [12, 8], [4, 13], [-4, 17], [-10, 26], [-12, 45], [-9, 90], [-4, 135], [2, 168], [8, 188], [18, 204], [23, 220], [20, 236], [10, 244], [1, 241], [-10, 247], [-21, 240], [-25, 224], [-21, 206], [-16, 188], [-17, 168], [-21, 135], [-26, 90], [-30, 45], [-36, 24], [-40, 10], [-37, -4], [-29, -9], [-21, -5], [-13, -8], [-7, -12]], true),
  origenRecto: curva([[17, -31], [24, -31], [29, -23], [28, -14], [22, -13], [18, -21]], true),
  origenLateral: curva([[-37, -3], [-29, -6], [-25, 6], [-22, 20], [-25, 40], [-24, 70], [-22, 105], [-24, 112], [-27, 90], [-31, 45], [-36, 24], [-40, 10]], true),
  origenMedial: curva([[-22, 14], [-12, 18], [-9, 28], [-11, 45], [-9, 80], [-6, 115], [-10, 112], [-13, 80], [-15, 48], [-17, 30]], true),
  origenInter: curva([[-25, 32], [-17, 32], [-14, 50], [-12, 90], [-8, 130], [-6, 158], [-14, 160], [-19, 132], [-23, 90], [-27, 50]], true)
};
const TIBIA = [[-2, 20, 0, 19], [0, 27, 0, 21], [3, 36, 0, 17.5], [5, 50, 0, 12.5], [4, 75, 0, 10], [2, 115, -1, 8.6], [0, 155, -2, 8], [-1, 180, -3, 9.6], [-1, 193, -3, 12], [-1, 201, -4, 11]];
const PERONE = [[-15, 36, 20, 6], [-15, 44, 20, 8], [-14, 56, 19, 5], [-12, 90, 18, 4.2], [-10, 135, 16, 4.2], [-9, 170, 14, 4.8], [-8, 192, 13, 7], [-8, 205, 13, 7], [-8, 212, 13, 4.5]];
const VERDE = [[20, 32, 0, 6], [21, 40, 0, 8], [18, 48, 0, 6]];
const PIELPIERNA = [[4, -8, 0, 33], [2, 12, 0, 33], [-1, 36, 0, 30], [-7, 62, 0, 32], [-7, 88, 0, 30], [-3, 120, 0, 23], [0, 155, 0, 16.5], [0, 185, 0, 15.5], [-2, 200, 0, 17]];
// pie visto de lado: [frente, abajo], medido desde el tobillo
const PIE = {
  forma: [[17, -8], [22, 4], [38, 14], [62, 22], [86, 27], [97, 33], [97, 40], [84, 43], [40, 42], [14, 41], [-10, 43], [-26, 41], [-32, 32], [-30, 18], [-22, 4], [-20, -10]],
  lineas: [[[82, 27], [88, 32], [87, 38]], [[70, 24], [77, 29], [76, 36]], [[58, 21], [65, 26], [65, 32]], [[-10, 6], [-3, 2], [4, 8]]]
};

const trazo = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"';
const hueso = (d, id, dx = -5, dy = 0, w = 1.4) => `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="var(--hueso)"/><g clip-path="url(#${id})"><path d="${d}" fill="none" stroke="var(--hueso2)" stroke-width="9" transform="translate(${dx} ${dy})"/></g><path d="${d}" fill="none" ${trazo} stroke-width="${w}"/>`;
const huesoVivo = (k, id, dx, dy) => `<clipPath id="${id}"><path data-m="${k}"/></clipPath><path data-m="${k}" fill="var(--hueso)"/><g clip-path="url(#${id})"><path data-m="${k}" fill="none" stroke="var(--hueso2)" stroke-width="7" transform="translate(${dx} ${dy})"/></g><path data-m="${k}" fill="none" ${trazo} stroke-width="1.4"/>`;
const vientreMarco = (k, col, w, hilo) => `<path data-m="${k}" fill="var(--${col})" ${trazo} stroke-width="${w}"/><path data-m="${k}S" fill="var(--rojo3)" opacity=".3"/><path data-m="${k}L" fill="var(--luz)" opacity=".4"/>${hilo ? `<path data-m="${k}H" fill="none" stroke="var(--fibra)" stroke-width=".8" stroke-linecap="round" opacity=".75"/>` : ''}`;

const CX = 196, CY = 92;   // centro de la cadera en el viewBox
function laminaPrincipal() {
  return `<g transform="translate(${CX} ${CY})">
<defs><linearGradient id="desv" gradientUnits="userSpaceOnUse" x1="0" y1="-50" x2="0" y2="40"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="mpiel" maskUnits="userSpaceOnUse" x="-200" y="-100" width="420" height="620"><rect x="-200" y="-100" width="420" height="620" fill="url(#desv)"/></mask></defs>
<g mask="url(#mpiel)" fill="var(--piel)" stroke="var(--piel2)" stroke-width="2.8"><path data-m="pie"/><path data-m="piel"/><path data-m="pielPierna"/></g><g fill="var(--piel)"><path data-m="pie"/><path data-m="pielPierna"/></g><g mask="url(#mpiel)" fill="var(--piel)"><path data-m="piel"/></g><path data-m="pieL" fill="none" stroke="var(--piel3)" stroke-width="1.4" stroke-linecap="round"/>
${hueso(HUESO.coxal, 'q1', 5, -3)}<ellipse cx="31" cy="23" rx="12" ry="8" transform="rotate(20 31 23)" fill="var(--fondo)" ${trazo} stroke-width="1.2"/><path d="M14 -56C-4 -68 -30 -72 -50 -60M-20 -22C-16 -34 -4 -40 8 -36" fill="none" stroke="var(--hueso3)" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="1" cy="0" rx="18" ry="19" fill="var(--hueso2)" ${trazo} stroke-width="1.2"/>
<path d="${HUESO.origenRecto}" fill="var(--azul)" ${trazo} stroke-width="1"/>
${huesoVivo('perone', 'q2', 3, 1)}${huesoVivo('tibia', 'q3', -4, 2)}
${hueso(HUESO.femur, 'q4', -5, 1)}<path d="M-4 -12C4 -6 6 4 0 13M-34 14C-28 20 -20 22 -14 20M-14 200C-8 214 -8 230 -10 240M12 206C15 216 14 230 6 238" fill="none" stroke="var(--hueso3)" stroke-width="1.2" stroke-linecap="round"/>
<path d="${HUESO.origenLateral}" fill="var(--azul)" ${trazo} stroke-width="1"/><path d="${HUESO.origenMedial}" fill="var(--azul)" ${trazo} stroke-width="1"/>
<path class="soloInter" d="${HUESO.origenInter}" fill="var(--azul)" ${trazo} stroke-width="1"/>
<path data-m="verde" fill="var(--verde)" ${trazo} stroke-width="1"/>
<g>${vientreMarco('inter', 'rojo2', 1.5, true)}</g>
<path data-m="lig" fill="var(--tendon)" ${trazo} stroke-width="1.4"/><path data-m="ligV" fill="none" stroke="var(--tendon2)" stroke-width="1" stroke-linecap="round"/>
<g class="encima">${vientreMarco('medial', 'rojo', 1.5, true)}${vientreMarco('lateral', 'rojo', 1.5, true)}</g>
<path data-m="tendon" fill="var(--tendon)" ${trazo} stroke-width="1.4"/><path data-m="vetas" fill="none" stroke="var(--tendon2)" stroke-width="1" stroke-linecap="round"/>
${huesoVivo('rotula', 'q5', -3, 2)}
<g class="encima">${vientreMarco('recto', 'rojo', 1.5, true)}<path data-m="rectoA" fill="var(--tendon)" ${trazo} stroke-width="1"/></g>
<path data-m="inter" class="oculta" fill="none" stroke="var(--tendon)" stroke-width="1.6" stroke-dasharray="1.5 5" stroke-linecap="round"/>
</g>`;
}
function valores(g) {
  const v = OBLICUA, t = cuadriceps(g, v), c = (ANG[0] - g) / (ANG[0] - ANG[1]), d = {};
  for (const k of ['recto', 'lateral', 'medial', 'inter']) Object.assign(d, { [k]: t[k].forma, [k + 'S']: t[k].sombra, [k + 'L']: t[k].luz, [k + 'H']: t[k].hilos });
  Object.assign(d, { rectoA: t.recto.punta, tendon: t.tendon, vetas: t.vetas, rotula: t.hueso, lig: t.lig, ligV: t.ligV });
  d.tibia = tuboEn(TIBIA, g, v); d.perone = tuboEn(PERONE, g, v); d.verde = tuboEn(VERDE, g, v); d.pielPierna = tuboEn(PIELPIERNA, g, v);
  // el pie cuelga un poco cuando la pierna va hacia atrás
  const cae = g * .25 * Math.PI / 180, pie = l => l.map(([z, y]) => gira([z * Math.cos(cae) - y * Math.sin(cae), 198 + z * Math.sin(cae) + y * Math.cos(cae)], g, v));
  d.pie = curva(pie(PIE.forma), true); d.pieL = PIE.lineas.map(l => curva(pie(l))).join('');
  // piel del muslo: por fuera y por el frente sigue al músculo
  const ext = [.12, .3, .48, .66, .84].map(s => { const p = t.lateral.en(0, s); return [p[0] - 9 - 9 * (1 - s), p[1]]; }), fre = [.2, .36, .52, .68].map(s => { const p = t.recto.en(1, s); return [p[0] + 9, p[1]]; }), int = [.62, .82].map(s => { const p = t.medial.en(0, s); return [p[0] + 9, p[1]]; });
  const rod = [t.p(8, -8), t.p(-6, -8)].map(p => [p[0] + 9, p[1] + 3]);
  d.piel = curva([[-70, -40], [-20, -96], [34, -60], [40, -24], ...fre.slice(0, 3), ...int, ...rod, [22, 254], [0, 262], [-22, 256], [-34, 238], [-35, 215], ...ext.reverse(), [-68, 22], [-80, -8]], true);
  return { d, tr: {}, t, c };
}
// ---- Rótulos de la lámina (coordenadas del viewBox) ----
const guia = (r, d) => `<path ${r ? `data-r="${r}b"` : ''} d="${d}" fill="none" stroke="var(--fondo)" stroke-width="4.5" stroke-linecap="round"/><path ${r ? `data-r="${r}"` : ''} d="${d}" fill="none" stroke="var(--texto)" stroke-width="1.5" stroke-linecap="round"/>`;
const placa = (x, y, w, t, col) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="4" fill="var(--${col})"/><text class="t" x="${x + w / 2}" y="${y + 17}" text-anchor="middle">${t}</text>`;
const punto = r => `<circle data-r="${r}" r="3" fill="var(--texto)" stroke="var(--fondo)" stroke-width="1"/>`;
const X = 272;
function rotulos() {
  return guia('', `M${X} 12L252 12L221 68`) + placa(X, 0, 60, 'Origen', 'azulb') + `<text class="f" x="${X}" y="43">Recto femoral</text><text class="g" x="${X}" y="61">Espina ilíaca</text><text class="g" x="${X}" y="78">anteroinferior</text>`
    + guia('', 'M70 72L108 72L160 98') + placa(10, 60, 60, 'Origen', 'azulb') + `<text class="f" x="10" y="103">Vasto lateral</text><text class="g" x="10" y="121">Trocánter</text><text class="g" x="10" y="138">mayor y línea</text><text class="g" x="10" y="155">áspera</text>`
    + guia('int', '') + punto('intp') + placa(X, 108, 60, 'Origen', 'azulb') + `<text class="f" x="${X}" y="151">Vasto intermedio</text><text class="g" x="${X}" y="169">Fémur, por</text><text class="g" x="${X}" y="186">el frente</text>`
    + guia('med', '') + punto('medp') + placa(X, 216, 60, 'Origen', 'azulb') + `<text class="f" x="${X}" y="259">Vasto medial</text><text class="g" x="${X}" y="277">Fémur, por</text><text class="g" x="${X}" y="294">dentro y atrás</text>`
    + guia('', 'M62 26L100 26L146 34') + `<text class="g" x="10" y="31">Cadera</text>`
    + guia('rot', `M${X} 338L262 338`) + punto('rotp') + `<text class="g" x="${X + 4}" y="343">Rótula</text>`
    + guia('ins', `M${X} 386L262 386`) + punto('insp') + placa(X, 374, 78, 'Inserción', 'verdeb') + `<text class="g" x="${X}" y="416">Tuberosidad</text><text class="g" x="${X}" y="433">de la tibia</text>`
    + `<g class="medida"><path data-r="reglab" d="" fill="none" stroke="var(--fondo)" stroke-width="6" stroke-linecap="round"/><path data-r="antes" d="" fill="none" stroke="var(--hueso3)" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/><path data-r="regla" d="" fill="none" stroke="var(--rojo)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><text data-r="largo" class="f" x="96" text-anchor="end"></text></g>`
    + `<text data-r="tibia" class="g" text-anchor="middle">Tibia</text><text data-r="perone" class="g" text-anchor="middle">Peroné</text>`;
}
function moverRotulos({ t, c }, g) {
  const q = p => { const v = gira(p, g, OBLICUA); return [v[0] + CX, v[1] + CY]; }, en = p => [p[0] + CX, p[1] + CY];
  const a = q([0, 60]), b = q([0, 150]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
  const lado = (p, d, s, w) => { const k = d + w * Math.abs(nx) + 8 * Math.abs(ny); return { x: n(p[0] + s * nx * k), y: n(p[1] + s * ny * k + 5) }; };
  const M = en(t.medial.en(.16, .78)), I = en(t.inter.en(.5, .3)), O = en(t.p(0, -3)), S = q([24, 42]);
  const linea = (y, p) => `M${X} ${y}L262 ${y}L${n(p[0])} ${n(p[1])}`, dos = (k, y, p) => ({ [k]: { d: linea(y, p) }, [k + 'b']: { d: linea(y, p) }, [k + 'p']: { cx: n(p[0]), cy: n(p[1]) } });
  // la regla mide el vasto lateral, del trocánter al punto del tendón donde acaba casi toda su carne
  const y0 = CY + 20, fin = k => CY + k.p(62, 0)[1], y1 = fin(t), yr = CY + cuadriceps(ANG[0], OBLICUA).p(62, 0)[1], re = `M116 ${y0}L106 ${y0}L106 ${n(y1)}L116 ${n(y1)}`;
  return {
    ...dos('med', 228, M), ...dos('int', 120, I), ...dos('rot', 338, O), ...dos('ins', 386, S),
    regla: { d: re }, reglab: { d: re }, antes: { d: `M106 ${n(Math.min(yr, y1 + 5))}L106 ${n(yr)}` },
    largo: { y: n((y0 + y1) / 2 + 28), texto: c < .15 ? 'Largo' : c > .85 ? 'Corto' : 'Se acorta' },
    tibia: lado(q([8, 128]), 24, -1, 20), perone: lado(q([-10, mix(172, 128, c), 16]), mix(32, 24, c), 1, mix(20, 28, c))
  };
}
// ---- Persona de perfil para la secuencia: sube un escalón ----
// El pie de la pierna cercana no se mueve; sube la cadera y de esa distancia sale el ángulo de la rodilla.
const ESCALON = 140, TOBILLO = [150, -58 - ESCALON], PIERNA = 290;
const rota = ([x, y], a) => { const r = a * Math.PI / 180, s = Math.sin(r), c = Math.cos(r); return [x * c - y * s, x * s + y * c]; };
const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
// dobla una cadena de dos segmentos entre P y Q; lado dice hacia dónde sale la articulación
function dobla(P, Q, a, b, lado) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.min(Math.hypot(dx, dy), a + b - .5), x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)) * lado;
  return [P[0] + (dx * x - dy * h) / l, P[1] + (dy * x + dx * h) / l];
}
const CADERA = [-6, 312];   // medida desde el hombro, en el tronco
function cuerpo(k) {        // k: 0 pie en el escalón … 1 arriba
  const H = [mix(18, 136, k), mix(-638, -775, k)], lean = mix(9, 2, k) + 8 * Math.sin(Math.PI * k), S = suma(H, rota(CADERA, lean).map(v => -v));
  const R = dobla(H, TOBILLO, PIERNA, PIERNA, -1), w = Math.hypot(H[0] - TOBILLO[0], H[1] - TOBILLO[1]);
  const inter = 2 * Math.asin(Math.min(1, w / (2 * PIERNA))) * 180 / Math.PI, alfa = Math.atan2(R[1] - H[1], R[0] - H[0]) * 180 / Math.PI - 90;
  // la otra pierna deja el piso, libra la orilla y llega al mismo escalón
  const u = suave(k), L = [mix(-108, 112, u), mix(-80, -200, u) - 66 * Math.sin(Math.PI * u)], RL = dobla(H, L, PIERNA, PIERNA, -1);
  return { S, H, R, L, RL, lean, g: 180 - inter, alfa, punta: mix(24, 0, u) + 10 * Math.sin(Math.PI * u) };
}
const TRONCO = [[36, -58], [50, -69], [68, -70], [78, -75], [82, -86], [79, -94], [84, -99], [83, -105], [87, -110], [84, -117], [88, -122], [98, -126], [96, -133], [88, -146], [84, -158], [86, -170], [80, -192], [62, -211], [34, -220], [2, -216], [-22, -198], [-34, -172], [-33, -146], [-25, -122], [-20, -98], [-22, -74], [-34, -50], [-60, -26], [-80, 10], [-88, 60], [-82, 120], [-72, 180], [-68, 230], [-72, 290], [-40, 340], [30, 340], [70, 300], [78, 250], [76, 200], [82, 150], [92, 100], [92, 62], [74, 20], [48, -14], [36, -36]];
const CARA = [[[20, -140], [14, -150], [4, -148], [3, -138], [2, -128], [8, -116], [14, -116], [20, -117], [18, -126], [22, -130]], [[13, -136], [9, -138], [8, -132], [12, -128]], [[30, -104], [44, -92], [56, -84], [70, -80]], [[72, -152], [82, -153]], [[74, -104], [84, -105]]];
const PECHO = [[[0, -112], [-6, -78], [8, -44], [34, -26]], [[92, 84], [78, 104], [62, 106], [50, 96]], [[62, 130], [70, 142], [70, 158], [64, 170]], [[-72, 70], [-62, 110], [-60, 150], [-62, 190]]];
const FALDON = [[-72, 226], [-82, 262], [-84, 298], [-70, 334], [-30, 352], [30, 348], [66, 318], [80, 268], [81, 232], [40, 240], [0, 243], [-40, 238]];
const MANO = [[0, -2, 14], [0, 12, 18], [2, 32, 20], [7, 50, 17], [10, 62, 11]];
function valoresFig(k) {
  const b = cuerpo(k), t = cuadriceps(b.g, PERFIL), d = {}, L = p => p.map(q => suma(rota(q, b.lean), b.S));
  // la cabeza se queda mirando al frente: gira menos que el tronco, con el cuello de transición
  const cab = p => p.map(([x, y]) => { const u = suave(acota((-y - 10) / 80, 0, 1)), c = rota([x - 6, y + 50], -b.lean * .8 * u); return suma(rota([c[0] + 6, c[1] - 50], b.lean), b.S); });
  d.tronco = curva(cab(TRONCO), true); d.cara = CARA.map(p => curva(cab(p))).join(''); d.pecho = PECHO.map(p => curva(cab(p))).join('');
  d.faldon = curva(L(FALDON), true);
  const tramo = (P, Q, l) => l.map(([u, r]) => [...mix2(P, Q, u), r]), M = [[0, 55], [.2, 60], [.45, 57], [.7, 49], [.9, 44], [1, 43]], P = [[-.02, 43], [.12, 42], [.32, 44], [.55, 37], [.8, 26], [1, 24]], C = [[0, 60], [.1, 66], [.2, 65], [.28, 63]];
  d.muslo = tubo(tramo(b.H, b.R, M)); d.pierna = tubo(tramo(b.R, TOBILLO, P)); d.short = tubo(tramo(b.H, b.R, C));
  d.musloL = tubo(tramo(b.H, b.RL, M)); d.piernaL = tubo(tramo(b.RL, b.L, P)); d.shortL = tubo(tramo(b.H, b.RL, C));
  // brazos: el de cada lado va al revés que su pierna
  const brazo = (a, dobla) => { const E = suma(b.S, rota([0, 200], a)), W = suma(E, rota([0, 165], a - dobla)); return [tubo(tramo(b.S, E, [[0, 40], [.2, 41], [.45, 37], [.75, 30], [1, 27]])), tubo(tramo(E, W, [[0, 27], [.2, 31], [.45, 28], [.75, 20], [1, 15]])), tubo(MANO.map(([x, y, r]) => [...suma(W, rota([x, y], a - dobla - 6)), r]))]; };
  [d.brazo, d.ante, d.mano] = brazo(mix(32, 19, k), mix(34, 17, k)); [d.brazoL, d.anteL, d.manoL] = brazo(mix(-10, 2, k), mix(62, 24, k));
  for (const c of ['recto', 'lateral']) Object.assign(d, { [c]: t[c].forma, [c + 'S']: t[c].sombra, [c + 'L']: t[c].luz });
  d.tendon = t.tendon; d.rotula = t.hueso; d.lig = t.lig;
  return { d, tr: { marco: `translate(${n(b.H[0])} ${n(b.H[1])}) rotate(${n(b.alfa)}) scale(1.289)`, pieL: `translate(${n(b.L[0])} ${n(b.L[1])}) rotate(${n(b.punta)}) translate(0 58)` }, g: b.g };
}
function figura() {
  const o = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"', l = 'fill="none" stroke="var(--hueso3)" stroke-width="2.8" stroke-linecap="round"';
  // piezas del mismo color sin costura: primero todos los bordes, luego todos los rellenos
  const une = (col, ...k) => k.map(x => `<path data-m="${x}" fill="none" ${o} stroke-width="7.6"/>`).join('') + k.map(x => `<path data-m="${x}" fill="var(--${col})"/>`).join('');
  const pie = f => `<path d="M-30 -62C-36 -40 -40 -20 -38 -2L78 -2C82 -18 66 -28 48 -34C36 -40 28 -52 24 -64Z" fill="var(--${f})" ${o} stroke-width="3.8"/><path d="M-38 -12L78 -12" ${l}/>`;
  return `${une('hueso2', 'brazoL', 'anteL', 'manoL')}${une('hueso2', 'musloL', 'piernaL')}<g data-m="pieL">${pie('ropa2')}</g>${une('ropa2', 'shortL')}
<path data-m="tronco" fill="var(--cuerpo)" ${o} stroke-width="3.8"/><path data-m="cara" ${l}/><path data-m="pecho" ${l}/>
${une('cuerpo', 'muslo', 'pierna')}<g transform="translate(${TOBILLO[0]} ${-ESCALON})">${pie('ropa')}</g>${une('ropa', 'faldon', 'short')}
<g data-m="marco"><path data-m="lig" fill="var(--tendon)" ${o} stroke-width="2"/>${vientreMarco('lateral', 'rojo2', 2.4, false)}<path data-m="tendon" fill="var(--tendon)" ${o} stroke-width="2"/>${vientreMarco('recto', 'rojo', 2.4, false)}<path data-m="rotula" fill="var(--hueso)" ${o} stroke-width="2.2"/></g>
${une('cuerpo', 'brazo', 'ante', 'mano')}`;
}

// ---- Tiempos ----
const rampa = (t, a, b) => suave(acota((t - a) / (b - a), 0, 1));
// empieza doblada, estira, espera y vuelve a doblar
const cicloRodilla = t => { t %= 6; return rampa(t, .7, 2.7) - rampa(t, 3.7, 5.7); };
function tiempoDe(c) { let a = .7, b = 2.7; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; cicloRodilla(m) < c ? a = m : b = m; } return a; }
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
  const E = .262, PASO = 130, flecha = (x, y) => `<path d="M${x} ${y}V${y - 120}" fill="none" stroke="var(--fondo)" stroke-width="26" stroke-linecap="round"/><path d="M${x} ${y}V${y - 120}" fill="none" stroke="var(--rojo)" stroke-width="13" stroke-linecap="round"/><path d="M-21 11L0 -28L21 11Z" transform="translate(${x} ${y - 128})" fill="var(--rojo)" stroke="var(--rojo)" stroke-width="6" stroke-linejoin="round"/>`;
  // cada persona tiene su pedazo de escalera
  const escalera = `<path d="M-168 0H66V-${ESCALON}H318V0Z" fill="var(--madera)"/><path d="M-168 0H66V22H-168Z" fill="var(--madera)"/><path d="M66 0V-${ESCALON}H92V0Z" fill="var(--madera2)"/><path d="M-168 0H66V-${ESCALON}H318" fill="none" stroke="var(--tinta)" stroke-width="3.8" stroke-linejoin="round"/>`;
  return POSES.map((k, i) => `<g class="fig" transform="translate(${n(i * PASO + 46)} 352) scale(${E})">${escalera}${figura()}${i ? `<g class="fl">${flecha(-112, i > 1 ? -800 : -730)}</g>` : ''}</g>`).join('');
}

const css = `:host{display:block;
--fondo:light-dark(#fff,#14171b);--texto:light-dark(#1f2327,#eef0f2);--texto2:light-dark(#555d65,#b3bac1);--linea:light-dark(#d9dde1,#343a41);
--tinta:light-dark(#23272c,#07090b);--hueso:light-dark(#e6e8ea,#d9dcdf);--hueso2:light-dark(#c9cdd1,#aeb4ba);--hueso3:light-dark(#8d949b,#747c84);
--piel:light-dark(#f6eeea,#2c2725);--piel2:light-dark(#d9c8c0,#5e4f48);--piel3:light-dark(#a58d83,#c0a69b);
--rojo:#cf4a3f;--rojo2:#c03f36;--rojo3:#7d1f1b;--fibra:#7d1f1b;--luz:#f2a596;--tendon:#f7ecd9;--tendon2:#c9b48f;
--azul:light-dark(#3157d0,#5b7ff0);--verde:light-dark(#2a8750,#3aa566);--azulb:#3157d0;--verdeb:#25794a;
--cuerpo:light-dark(#e3e5e8,#c3c8cd);--ropa:light-dark(#aeb4ba,#7f878f);--ropa2:light-dark(#838b93,#5c646c);--madera:light-dark(#e2b678,#c99a5c);--madera2:light-dark(#c08f50,#94682f)}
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
.fig,.encima,.oculta,.medida,.soloInter{transition:opacity .35s}
#ver{grid-column:1/-1;width:auto;height:48px;border-radius:24px;padding:0 22px;justify-self:start;background:none;color:var(--texto);border:2px solid var(--texto);font-family:inherit;font-weight:700;font-size:18px;line-height:1}
#ver[aria-pressed=true]{background:var(--texto);color:var(--fondo)}
#ver:focus-visible{border-radius:24px}
.soloInter{opacity:0}.ver .soloInter{opacity:1}.ver .encima{opacity:.14}.ver .oculta,.ver .medida{opacity:0}
@media(max-width:350px){main{padding-inline:12px}}
@media(min-width:820px){.dos{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:44px;align-items:center}.lamina{max-width:480px}}`;
const html = `<div class="hoja"><main>
<h1>Cuádriceps</h1>
<p class="latin">Musculus quadriceps femoris</p>
<div class="dos">
<div>
<div class="lamina"><svg id="lamina" viewBox="0 -6 400 592" role="img" aria-label="Pierna derecha vista por el frente y un poco de lado. El recto femoral nace en la cadera; el vasto lateral, el medial y el intermedio, en el fémur. Los cuatro se juntan en un tendón que llega a la rótula y sigue hasta la tibia. Al estirar la rodilla, el músculo se acorta y se abulta."></svg></div>
<div class="mando">
<button id="play" type="button" aria-label="Pausar"></button>
<div><label for="rodilla">Estira la rodilla tú</label><input id="rodilla" type="range" min="0" max="100" step="0.5" value="0"></div>
<p id="estado">Doblada: el músculo está largo.</p>
<button id="ver" type="button" aria-pressed="false">Ver el vasto intermedio</button>
</div>
</div>
<div>
<p>Es el músculo del frente del muslo. Sus cuatro cabezas se juntan en un tendón que agarra la rótula. De ahí sigue un ligamento que jala la tibia, y la rodilla se estira.</p>
<ul>
<li><b>Estira la rodilla</b>Es su trabajo principal, y lo hacen las cuatro cabezas.</li>
<li><b>La rótula le da palanca</b>Va metida en el tendón y ayuda al músculo a jalar mejor.</li>
<li><b>El recto femoral también dobla la cadera</b>Es el único de los cuatro que la cruza.</li>
<li><b>El vasto intermedio va escondido</b>Las otras tres cabezas lo rodean.</li>
</ul>
</div>
</div>
<h2>Cuando subes un escalón</h2>
<svg id="gesto" viewBox="0 0 390 358" role="img" aria-label="Tres pasos: una persona pone el pie en el escalón con la rodilla doblada, empuja y sube, y termina arriba con la pierna estirada y el cuádriceps corto y abultado."></svg>
<div class="pasos" id="pasos"><div><b>Pisas</b>Rodilla doblada, cuádriceps largo.</div><div><b>Empujas</b>Se acorta y estira la rodilla.</div><div><b>Arriba</b>Queda corto y abultado.</div></div>
<p class="pie">Pierna derecha, vista por el frente y un poco de lado. Es un esquema: faltan los demás músculos y el abultamiento está exagerado para que se note. La línea punteada marca el vasto intermedio, que queda tapado. Al subir también empujan otros músculos, como los de la cadera.<br><br>Anatomía revisada en
<a target="_blank" rel="noopener" href="https://www.kenhub.com/es/library/anatomia-es/musculo-cuadriceps-femoral">Kenhub</a>,
<a target="_blank" rel="noopener" href="https://radiopaedia.org/articles/quadriceps-muscles">Radiopaedia</a>,
<a target="_blank" rel="noopener" href="https://teachmeanatomy.info/es/extremidad-inferior/musculos/muslo/compartimento-anterior/">TeachMeAnatomy</a> y
<a target="_blank" rel="noopener" href="https://www.ncbi.nlm.nih.gov/books/NBK513334/">StatPearls</a>, que también menciona su papel al subir escaleras.</p>
</main></div>`;
function abre(raiz) {

// ---- Página ----
const $ = i => raiz.getElementById(i), lam = $('lamina'), ges = $('gesto'), rodilla = $('rodilla'), play = $('play'), pasos = [...$('pasos').children];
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
  const t = c < .15 ? 'Doblada: el músculo está largo.' : c > .85 ? 'Estirada: el músculo quedó corto y abultado.' : 'A medias: se acorta y jala la tibia.';
  if (t !== dicho) $('estado').textContent = dicho = t;
}
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let anda = !quieto, reloj = 0, reloj2 = 0, antes = 0;
const ICONO = { si: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 3h4v16H5zM13 3h4v16h-4z" fill="currentColor"/></svg>', no: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M6 2.5v17L19.5 11z" fill="currentColor"/></svg>' };
function boton() { play.innerHTML = anda ? ICONO.si : ICONO.no; play.setAttribute('aria-label', anda ? 'Pausar' : 'Reproducir'); }
play.onclick = () => { anda = !anda; if (anda) reloj = tiempoDe(c); boton(); };
const ver = $('ver');
ver.onclick = () => { const x = lam.classList.toggle('ver'); ver.setAttribute('aria-pressed', x); ver.textContent = x ? 'Ver las cuatro cabezas' : 'Ver el vasto intermedio'; };
rodilla.oninput = () => { anda = false; boton(); pon(rodilla.value / 100); };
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
  if (anda && visto.get(lam)) { reloj += dt; pon(cicloRodilla(reloj)); rodilla.value = c * 100; }
  if (!quieto && visto.get(ges)) { reloj2 += dt; gesto(reloj2); }
  requestAnimationFrame(cuadro);
}
boton();
pon(quieto ? .6 : 0); rodilla.value = c * 100;
gesto(0);
if (quieto) gente.forEach((f, i) => { f.e.style.opacity = 1; pinta(f.p, valoresFig(POSES[i])); if (f.flecha) f.flecha.style.opacity = 1; });
requestAnimationFrame(cuadro);
}
(window.LAMINAS = window.LAMINAS || {})['cuadriceps'] = { css, html, abre, mini: { vb: '8 -6 370 583', marco: laminaPrincipal, prepara: svg => { const p = [...svg.querySelectorAll('[data-m]')]; return t => { const v = valores(ANG[0] + (ANG[1] - ANG[0]) * cicloRodilla(t)); for (const e of p) { const k = e.dataset.m; if (v.d[k] != null) e.setAttribute('d', v.d[k]); else if (v.tr[k] != null) e.setAttribute('transform', v.tr[k]); } }; } } };
})();
