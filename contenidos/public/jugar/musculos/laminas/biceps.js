/* Lámina "biceps". La genera arma.js a partir de su carpeta; los cambios se hacen allá. */
(() => {
/* ARTE: funciones puras. Entra un ángulo, sale el dibujo. Unidades: 1 cm ≈ 6.8 u.
   Vista: brazo derecho por su lado externo; el frente del cuerpo queda a la derecha. */
const n = v => Math.round(v * 10) / 10;
const mix = (a, b, t) => a + (b - a) * t;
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

// Articulaciones, con el hombro en (0,0)
const CODO = [6, 205];
const INSERCION = [11, 31];           // en el radio, medido desde el codo
const TENDON = 54;                    // el tendón no se estira: largo fijo
const ANG = [6, 126];
// lleva un punto del antebrazo al dibujo según el ángulo del codo
function gira([x, y], g) {
  const r = g * Math.PI / 180, s = Math.sin(r), c = Math.cos(r);
  return [CODO[0] + x * c + y * s, CODO[1] - x * s + y * c];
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

// Todo lo que cambia con el ángulo del codo
function brazo(g) {
  const I = gira(INSERCION, g), c = (g - ANG[0]) / (ANG[1] - ANG[0]);
  const Bx = mix(25, 23, c), By = I[1] - Math.sqrt(TENDON ** 2 - (I[0] - Bx) ** 2), B = [Bx, By];
  const largo = By - 40, reposo = 143, gordo = (reposo / largo) ** .95;
  const larga = vientre([15, 40], [B[0] - 1.6, B[1]], 28 * gordo, .74, 12, 3, mix(1.0, .92, c), mix(.85, 1.12, c));
  const corta = vientre([39, 28], [B[0] + 2, B[1] - 2], 26 * gordo, .68, 11, 8, mix(1.12, 1.1, c), mix(.85, 1.12, c));
  // tendón de abajo: pasa por delante del codo y llega al radio
  const u = gira([INSERCION[0] + 9, INSERCION[1] - 16], g);
  const c1 = [B[0] + 1, B[1] + 20], tend = [];
  const izq = [], der = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, p = cubica(B, c1, u, I, t), q = cubica(B, c1, u, I, Math.min(1, t + .02)), q0 = cubica(B, c1, u, I, Math.max(0, t - .02));
    let dx = q[0] - q0[0], dy = q[1] - q0[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = mix(4.2, 3.1, Math.min(1, t * 1.6)) - (t > .9 ? (t - .9) * 14 : 0);
    izq.push([p[0] + dy * w, p[1] - dx * w]); der.unshift([p[0] - dy * w, p[1] + dx * w]); tend.push(p);
  }
  const lengua = larga.adentro(.68, .55), l0 = larga.adentro(.86, .22), l1 = larga.adentro(.86, .84);
  // lámina fibrosa hacia la fascia del antebrazo
  const ap = curva([tend[1], tend[4], gira([15, 52], g), gira([21, 80], g), gira([24, 62], g), [tend[3][0] + 6, tend[3][1]]], true);
  // piel
  const med = g / 2, r = med * Math.PI / 180;
  const bis = (x, y) => gira([x, y], med);
  const frente = t => { const p = corta.frente(t); return [p[0] + 11, p[1]]; };
  const pliegue = Math.min(24 / Math.cos(r), 40);
  const piel = curva([
    [-6, -34], [-30, -22], [-44, 8], [-46, 50], [-43, 100], [-37, 150], [-31, 184],
    bis(-28 - 3 * c, mix(2, 4, c)), gira([-31, 34], g), gira([-33, 70], g), gira([-27, 120], g), gira([-19, 164], g),
    gira([-9, 181], g), gira([9, 181], g),
    gira([20, 164], g), gira([29, 120], g), gira([36, 80], g), gira([34, 60], g),
    bis(pliegue, 0),
    frente(.93), frente(.75), frente(.55), frente(.38), frente(.2), [56, 26], [50, -10], [28, -32]
  ], true);
  return { larga, corta, I, B, piel, ap, tendon: curva([lengua, l0].concat(der.slice().reverse().slice(1), izq.slice().reverse().slice(0, -1), [l1]), true), brillo: curva(tend.slice(0, 8)), c };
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
const hueso = (d, id, dx = -5, dy = 0, w = 1.4) => `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="var(--hueso)"/><g clip-path="url(#${id})"><path d="${d}" fill="none" stroke="var(--hueso2)" stroke-width="9" transform="translate(${dx} ${dy})"/></g><path d="${d}" fill="none" ${trazo} stroke-width="${w}"/>`;

const mano = (f, t, w) => `<path d="${MANO.puno}" fill="${f}"/><path d="${MANO.contorno}" fill="none" stroke="${t}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${MANO.indice}" fill="none" stroke="${t}" stroke-width="${w}" stroke-linecap="round"/><path d="${MANO.pulgar}" fill="${f}" stroke="${t}" stroke-width="${w}"/><path d="${MANO.una}" fill="none" stroke="${t}" stroke-width="${w * .75}" stroke-linecap="round"/>`;

// Marcos: lo que se mueve lleva data-m; pinta() lo actualiza
function musculo(conTendon) {
  return `<path data-m="corta" fill="var(--rojo2)" ${trazo} stroke-width="1.5"/><path data-m="cortaS" fill="var(--rojo3)" opacity=".35"/><path data-m="cortaL" fill="var(--luz)" opacity=".38"/><path data-m="cortaH" fill="none" stroke="var(--fibra)" stroke-width=".8" stroke-linecap="round" opacity=".75"/>${conTendon ? `<path d="M43 -8C44 6 41 16 39 31" fill="none" stroke="var(--tinta)" stroke-width="7.6"/><path d="M43 -8C44 6 41 16 39 34" fill="none" stroke="var(--tendon)" stroke-width="4.8" stroke-linecap="round"/><path data-m="cortaA" fill="var(--tendon)"/>` : `<path data-m="cortaA" fill="var(--tendon)"/>`}
<path data-m="larga" fill="var(--rojo)" ${trazo} stroke-width="1.5"/><path data-m="largaS" fill="var(--rojo3)" opacity=".35"/><path data-m="largaL" fill="var(--luz)" opacity=".42"/><path data-m="largaH" fill="none" stroke="var(--fibra)" stroke-width=".8" stroke-linecap="round" opacity=".75"/>${conTendon ? `<path d="M20 -18C9 -17 9 -4 12 8C14 18 15 28 15 43" fill="none" stroke="var(--tinta)" stroke-width="7.6"/><path d="M20 -18C9 -17 9 -4 12 8C14 18 15 28 15 46" fill="none" stroke="var(--tendon)" stroke-width="4.8" stroke-linecap="round"/><path data-m="largaA" fill="var(--tendon)"/>` : `<path data-m="largaA" fill="var(--tendon)"/>`}
<path data-m="tendon" fill="var(--tendon)" ${trazo} stroke-width="1.3"/>`;
}
function laminaPrincipal() {
  return `<g transform="translate(150 128)">
<defs><linearGradient id="desv" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="42"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="mpiel" maskUnits="userSpaceOnUse" x="-150" y="-130" width="420" height="600"><rect x="-150" y="-130" width="420" height="600" fill="url(#desv)"/></mask></defs>
<g mask="url(#mpiel)"><path data-m="piel" fill="var(--piel)" stroke="var(--piel2)" stroke-width="1.4"/></g>
<path d="${HUESO.espina}" fill="var(--hueso2)" ${trazo} stroke-width="1.2"/>${hueso(HUESO.hombroplato, 'h1', 6, 0)}<path d="M66 -14C62 20 52 66 40 112M34 30C38 60 38 90 36 112" fill="none" stroke="var(--hueso3)" stroke-width="1.2" stroke-linecap="round"/>
<path d="${curva([[13, -14], [14, -25], [21, -28], [28, -24], [26, -13], [20, -7]], true)}" fill="var(--azul)" ${trazo} stroke-width="1"/>
<g data-m="antebrazo">${hueso(HUESO.cubito, 'h2', -4)}</g>
${hueso(HUESO.humero, 'h3', -6, 2)}
<path d="M-14 -13C-7 -7 5 -8 11 -15M11 2C13 10 11 20 8 30M-10 190C-3 184 6 184 13 190" fill="none" stroke="var(--hueso3)" stroke-width="1.2" stroke-linecap="round"/><circle cx="6" cy="205" r="7" fill="none" stroke="var(--hueso3)" stroke-width="1.2"/>
${hueso(HUESO.clavicula, 'h4', 0, 6)}${hueso(HUESO.acromion, 'h5', -2, 6)}
${hueso(HUESO.coracoides, 'h6', 3, 0)}<path d="${curva([[34, -9], [37, -17], [45, -19], [50, -12], [45, -3], [37, -3]], true)}" fill="var(--azul)" ${trazo} stroke-width="1"/>
<path data-m="ap" fill="var(--tendon)" opacity=".5" stroke="var(--tendon2)" stroke-width=".8"/>
<g data-m="antebrazo2">${hueso(HUESO.radio, 'h7', -4)}<path d="${HUESO.tuberosidad}" fill="var(--verde)" ${trazo} stroke-width="1"/>
${mano('var(--piel)', 'var(--piel3)', 1.5)}</g>
${musculo(true)}
<path data-m="brillo" fill="none" stroke="var(--tendon2)" stroke-width="1" stroke-linecap="round" opacity=".7"/>
</g>`;
}
function valores(g) {
  const b = brazo(g), t = `rotate(${n(-g)} ${CODO[0]} ${CODO[1]}) translate(${CODO[0]} ${CODO[1]})`;
  const v = { piel: b.piel, ap: b.ap, tendon: b.tendon, brillo: b.brillo };
  for (const k of ['larga', 'corta']) Object.assign(v, { [k]: b[k].forma, [k + 'S']: b[k].sombra, [k + 'L']: b[k].luz, [k + 'H']: b[k].hilos, [k + 'A']: b[k].puntaA, [k + 'B']: b[k].puntaB });
  return { d: v, tr: { antebrazo: t, antebrazo2: t }, b };
}

// ---- Persona de perfil para la secuencia (mismas articulaciones que la lámina) ----
const CUERPO = {
  // cabeza y tronco en un solo contorno, para que el cuello no tenga costura
  tronco: curva([[36, -58], [50, -69], [68, -70], [78, -75], [82, -86], [79, -94], [84, -99], [83, -105], [87, -110], [84, -117], [88, -122], [98, -126], [96, -133], [88, -146], [84, -158], [86, -170], [80, -192], [62, -211], [34, -220], [2, -216], [-22, -198], [-34, -172], [-33, -146], [-25, -122], [-20, -98], [-22, -74], [-34, -50], [-60, -26], [-80, 10], [-88, 60], [-80, 120], [-64, 180], [-60, 215], [-74, 250], [-92, 285], [-80, 350], [0, 360], [74, 345], [80, 300], [78, 250], [74, 200], [80, 150], [92, 100], [92, 62], [74, 20], [48, -14], [36, -36]], true),
  short: curva([[-68, 232], [-88, 270], [-96, 306], [-92, 350], [-84, 400], [-76, 452], [-20, 462], [50, 452], [74, 400], [82, 340], [80, 280], [77, 236], [0, 246]], true),
  pierna: curva([[-76, 420], [-62, 500], [-46, 560], [-42, 600], [-52, 650], [-46, 720], [16, 720], [26, 650], [34, 600], [38, 560], [48, 500], [58, 420]], true)
};
function figura(id, g) {
  const o = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"', l = 'fill="none" stroke="var(--hueso3)" stroke-width="2.6" stroke-linecap="round"';
  return `<path d="${CUERPO.pierna}" transform="translate(24 -4)" fill="var(--hueso2)" ${o} stroke-width="3"/><path d="${CUERPO.short}" transform="translate(16 -3)" fill="var(--ropa2)" ${o} stroke-width="3"/><path d="${CUERPO.pierna}" fill="var(--cuerpo)" ${o} stroke-width="3.4"/>
<path d="M-34 590C-20 600 0 602 20 592M-34 640C-42 670 -36 700 -30 716" ${l}/>
<path d="${CUERPO.tronco}" fill="var(--cuerpo)" ${o} stroke-width="3.4"/>
<path d="M0 -112C-6 -78 8 -44 34 -26M20 -140C14 -150 4 -148 3 -138C2 -128 8 -116 14 -116C20 -117 18 -126 22 -130M13 -136C9 -138 8 -132 12 -128M30 -104C44 -92 56 -84 70 -80M72 -152L82 -153M74 -104L84 -105" ${l}/>
<path d="M92 84C78 104 62 106 50 96M58 128C66 140 66 156 60 168M56 172C64 184 64 200 60 212M-70 70C-58 110 -54 150 -56 190" ${l}/>
<path d="${CUERPO.short}" fill="var(--ropa)" ${o} stroke-width="3.4"/><path d="M-90 300C-60 330 -30 336 0 330M-10 452C-6 420 0 390 14 366" fill="none" stroke="var(--ropa2)" stroke-width="2.6" stroke-linecap="round"/>
<g data-m="bolsa"><path d="M-3 0C-14 26 -30 44 -34 66M3 0C14 26 30 44 34 66" fill="none" stroke="var(--tinta)" stroke-width="8"/><path d="M-3 0C-14 26 -30 44 -34 66M3 0C14 26 30 44 34 66" fill="none" stroke="var(--bolsa2)" stroke-width="3.6"/>
<path d="M14 66C10 40 16 26 24 14C32 26 36 44 32 66ZM26 68C30 48 42 36 54 34C54 48 48 60 42 70Z" fill="var(--hoja)" ${o} stroke-width="3"/><path d="M-44 70C-52 44 -46 22 -34 20C-20 20 -14 44 -16 70Z" fill="var(--pan)" ${o} stroke-width="3"/><path d="M-42 44L-28 38M-40 56L-22 49" ${l}/>
<path d="M-52 62L52 62C58 100 60 140 56 176C30 184 -30 184 -56 176C-60 140 -58 100 -52 62Z" fill="var(--bolsa)" ${o} stroke-width="3.4"/><path d="M-56 96C-20 102 20 102 56 96M-58 136C-20 143 20 143 58 136" fill="none" stroke="var(--bolsa2)" stroke-width="7"/></g>
<path data-m="piel" fill="var(--cuerpo)" ${o} stroke-width="3.4"/>
<g data-m="antebrazo2"><path d="M20 90C22 120 16 146 8 160M-14 70C-14 100 -10 130 -4 156" ${l}/>${mano('var(--cuerpo)', 'var(--tinta)', 3)}</g>
<path d="M-38 10C-30 44 -16 60 -2 70C10 56 30 30 46 6M-22 80C-26 110 -24 140 -18 172" ${l}/>
<path data-m="corta" fill="var(--rojo2)" ${o} stroke-width="3"/><path data-m="cortaL" fill="var(--luz)" opacity=".35"/><path data-m="tendon" fill="var(--tendon)" ${o} stroke-width="2.4"/><path data-m="larga" fill="var(--rojo)" ${o} stroke-width="3"/><path data-m="largaS" fill="var(--rojo3)" opacity=".35"/><path data-m="largaL" fill="var(--luz)" opacity=".45"/>`;
}
// la bolsa cuelga del puño y siempre apunta al suelo
function bolsa(g, vaiven) { const p = gira([4, 210], g); return `translate(${n(p[0])} ${n(p[1])}) rotate(${n(vaiven)})`; }

// ---- Rótulos de la lámina (coordenadas del viewBox) ----
const guia = (r, d) => `<path ${r ? `data-r="${r}b"` : ''} d="${d}" fill="none" stroke="var(--fondo)" stroke-width="4.5" stroke-linecap="round"/><path ${r ? `data-r="${r}"` : ''} d="${d}" fill="none" stroke="var(--texto)" stroke-width="1.5" stroke-linecap="round"/>`;
const placa = (x, y, w, t, col) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="4" fill="var(--${col})"/><text class="t" x="${x + w / 2}" y="${y + 17}" text-anchor="middle">${t}</text>`;
function rotulos() {
  return guia('', 'M70 24L132 24L170 102') + placa(10, 12, 60, 'Origen', 'azulb') + `<text class="f" x="10" y="55">Cabeza larga</text><text class="g" x="10" y="72">Tubérculo</text><text class="g" x="10" y="89">supraglenoideo</text>`
    + guia('', 'M276 103L262 103L199 116') + placa(276, 91, 60, 'Origen', 'azulb') + `<text class="f" x="276" y="134">Cabeza corta</text><text class="g" x="276" y="151">Apófisis coracoides</text>`
    + guia('ins', 'M88 384L100 384') + '<circle data-r="insp" r="3" fill="var(--texto)" stroke="var(--fondo)" stroke-width="1"/>' + placa(10, 372, 78, 'Inserción', 'verdeb') + `<text class="g" x="10" y="414">Tuberosidad</text><text class="g" x="10" y="431">del radio</text>`
    + guia('', 'M68 145L139 145') + `<text class="g" x="10" y="150">Húmero</text>`
    + `<path data-r="antes" d="" fill="none" stroke="var(--hueso3)" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/><path data-r="regla" d="" fill="none" stroke="var(--rojo)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><text data-r="largo" class="f" x="80" text-anchor="end"></text>`
    + `<text data-r="radio" class="g" text-anchor="middle">Radio</text><text data-r="cubito" class="g" text-anchor="middle">Cúbito</text>`;
}
function moverRotulos(b, g) {
  const q = p => { const v = gira(p, g); return [v[0] + 150, v[1] + 128]; }, r = g * Math.PI / 180, nx = Math.cos(r), ny = -Math.sin(r);
  const i = q([10, 39]), y0 = 170, y1 = 128 + b.B[1], yr = 170 + 143;
  // el nombre se separa del hueso según cuánto mide de ancho o de alto en esa dirección
  const lado = (y, d, s, w) => { const p = q([0, y]), k = d + w * Math.abs(nx) + 8 * Math.abs(ny); return { x: n(p[0] + s * nx * k), y: n(p[1] + s * ny * k + 5) }; };
  const guiaI = `M88 384L104 384L${n(i[0])} ${n(i[1])}`;
  return {
    ins: { d: guiaI }, insb: { d: guiaI }, insp: { cx: n(i[0]), cy: n(i[1]) },
    regla: { d: `M97 ${y0}L87 ${y0}L87 ${n(y1)}L97 ${n(y1)}` }, antes: { d: `M87 ${n(Math.min(yr, y1 + 5))}L87 ${yr}` },
    largo: { y: n((y0 + y1) / 2 + 5), texto: b.c < .3 ? 'Largo' : b.c > .7 ? 'Corto' : 'Se acorta' },
    radio: lado(mix(122, 158, b.c), mix(31, 22, b.c), 1, 20), cubito: lado(122, 30, -1, 23)
  };
}

// ---- Tiempos ----
const rampa = (t, a, b) => suave(acota((t - a) / (b - a), 0, 1));
const cicloCodo = t => { t %= 6; return rampa(t, .7, 2.7) - rampa(t, 3.7, 5.7); };
function tiempoDe(c) { let a = .7, b = 2.7; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; cicloCodo(m) < c ? a = m : b = m; } return a; }
// La secuencia es un relevo: cada persona hace su tramo y se lo pasa a la siguiente
const POSES = [8, 74, 118], RELEVO = [0, 1.7, 4.1, 7.2];
function estadoGesto(t) {
  t %= RELEVO[3];
  return POSES.map((g, i) => {
    const a = RELEVO[i], activa = t >= a && t < RELEVO[i + 1], d = t - a, desde = i ? POSES[i - 1] : g;
    if (!activa) return { activa, g, vaiven: 0, flecha: .0 };
    const mov = i ? rampa(d, .15, 1.75) : 0;
    const v = i ? Math.sin(d * 5) * 7 * Math.exp(-Math.max(0, d - 1) * 1.6) * Math.min(1, d * 2) : Math.sin(d * 4) * 4;
    return { activa, g: mix(desde, g, mov), vaiven: v, flecha: i ? 1 : 0 };
  });
}
function gestoMarco() {
  const X = [44, 146, 284], F = ['', 'M282 400C301 340 301 280 282 226', 'M262 330C284 260 276 170 238 110'];
  const punta = [null, [282, 226, -22], [238, 110, -32]];
  return `<defs><linearGradient id="pierde" x1="0" y1="0" x2="0" y2="1"><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="mg" maskUnits="userSpaceOnUse" x="-10" y="0" width="410" height="300"><rect x="-10" width="410" height="300" fill="url(#pierde)"/></mask></defs><g mask="url(#mg)">`
    + POSES.map((g, i) => `<g class="fig" transform="translate(${X[i]} 80) scale(.335)">${figura(i, g)}${F[i] ? `<g class="fl"><path d="${F[i]}" fill="none" stroke="var(--fondo)" stroke-width="24" stroke-linecap="round"/><path d="${F[i]}" fill="none" stroke="var(--rojo)" stroke-width="12" stroke-linecap="round"/><path d="M-20 10L0 -26L20 10Z" transform="translate(${punta[i][0]} ${punta[i][1]}) rotate(${punta[i][2]})" fill="var(--rojo)" stroke="var(--rojo)" stroke-width="6" stroke-linejoin="round"/></g>` : ''}</g>`).join('') + '</g>';
}

const css = `:host{display:block;
--fondo:light-dark(#fff,#14171b);--texto:light-dark(#1f2327,#eef0f2);--texto2:light-dark(#555d65,#b3bac1);--linea:light-dark(#d9dde1,#343a41);
--tinta:light-dark(#23272c,#07090b);--hueso:light-dark(#e6e8ea,#d9dcdf);--hueso2:light-dark(#c9cdd1,#aeb4ba);--hueso3:light-dark(#8d949b,#747c84);
--piel:light-dark(#f6eeea,#2c2725);--piel2:light-dark(#d9c8c0,#5e4f48);--piel3:light-dark(#a58d83,#c0a69b);
--rojo:#cf4a3f;--rojo2:#c03f36;--rojo3:#7d1f1b;--fibra:#7d1f1b;--luz:#f2a596;--tendon:#f7ecd9;--tendon2:#c9b48f;
--azul:light-dark(#3157d0,#5b7ff0);--verde:light-dark(#2a8750,#3aa566);--azulb:#3157d0;--verdeb:#25794a;
--cuerpo:light-dark(#e3e5e8,#c3c8cd);--ropa:light-dark(#aeb4ba,#7f878f);--ropa2:light-dark(#838b93,#5c646c);--bolsa:#efb93f;--bolsa2:#d9772b;--hoja:#8fae5d;--pan:#d9a566}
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
.fig{transition:opacity .35s}
@media(min-width:820px){.dos{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:44px;align-items:center}.lamina{max-width:480px}}`;
const html = `<div class="hoja"><main>
<h1>Bíceps braquial</h1>
<p class="latin">Musculus biceps brachii</p>
<div class="dos">
<div>
<div class="lamina"><svg id="lamina" viewBox="0 6 400 566" role="img" aria-label="Brazo derecho visto desde afuera. El bíceps nace en dos puntos de la escápula, baja por delante del húmero y se inserta en el radio. Al doblar el codo se acorta y se abulta."></svg></div>
<div class="mando">
<button id="play" type="button" aria-label="Pausar"></button>
<div><label for="codo">Dobla el codo tú</label><input id="codo" type="range" min="0" max="100" step="0.5" value="0"></div>
<p id="estado">Estirado: el músculo está largo.</p>
</div>
</div>
<div>
<p>Tiene dos cabezas. Las dos nacen en la escápula, se juntan a medio brazo y acaban en un solo tendón que jala el radio.</p>
<ul>
<li><b>Dobla el codo</b>Lo ayuda el braquial, que va debajo y es el flexor más fuerte.</li>
<li><b>Voltea la palma hacia arriba</b>Gira el antebrazo (supinación), y lo hace mejor con el codo doblado.</li>
<li><b>Ayuda a subir el brazo al frente</b>En el hombro su fuerza es poca.</li>
</ul>
</div>
</div>
<h2>Cuando subes la bolsa del mandado</h2>
<svg id="gesto" viewBox="0 0 390 300" role="img" aria-label="Tres pasos: el brazo cuelga con la bolsa, el codo se dobla y sube, y la bolsa llega arriba con el bíceps corto y abultado."></svg>
<div class="pasos" id="pasos"><div><b>Abajo</b>El bíceps está largo.</div><div><b>Sube</b>Se acorta y jala el radio.</div><div><b>Arriba</b>Queda corto y abultado.</div></div>
<p class="pie">Brazo derecho, visto por su lado externo. Es un esquema: faltan los demás músculos. La lámina clara que sale del tendón es la aponeurosis bicipital, que se une a la fascia del antebrazo.<br><br>Anatomía revisada en
<a target="_blank" rel="noopener" href="https://www.elsevier.com/resources/anatomy/muscular-system/muscles-of-upper-limb/long-head-of-biceps-brachii/23084">Elsevier Complete Anatomy</a>,
<a target="_blank" rel="noopener" href="https://www.kenhub.com/es/library/anatomia-es/musculo-biceps-braquial">Kenhub</a>,
<a target="_blank" rel="noopener" href="https://radiopaedia.org/articles/biceps-brachii?lang=us">Radiopaedia</a>,
<a target="_blank" rel="noopener" href="https://learning.medicine.wsu.edu/gross-anatomy/textbook/10-arm/arm">Washington State University</a> y
<a target="_blank" rel="noopener" href="https://www.physio-pedia.com/Biceps_brachii">Physiopedia</a>.</p>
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
  const r = moverRotulos(v.b, mix(ANG[0], ANG[1], c));
  for (const k in r) for (const a in r[k]) a === 'texto' ? rot[k].textContent !== r[k][a] && (rot[k].textContent = r[k][a]) : rot[k].setAttribute(a, r[k][a]);
  const t = c < .12 ? 'Estirado: el músculo está largo.' : c > .85 ? 'Doblado: quedó corto y abultado.' : 'A medias: se acorta, engorda y jala el radio.';
  if (t !== dicho) $('estado').textContent = dicho = t;
}
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let anda = !quieto, reloj = 0, reloj2 = 0, antes = 0;
const ICONO = { si: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 3h4v16H5zM13 3h4v16h-4z" fill="currentColor"/></svg>', no: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M6 2.5v17L19.5 11z" fill="currentColor"/></svg>' };
function boton() { play.innerHTML = anda ? ICONO.si : ICONO.no; play.setAttribute('aria-label', anda ? 'Pausar' : 'Reproducir'); }
play.onclick = () => { anda = !anda; if (anda) reloj = tiempoDe(c); boton(); };
codo.oninput = () => { anda = false; boton(); pon(codo.value / 100); };
// cada persona es una instancia del mismo brazo
const gente = [...ges.querySelectorAll('.fig')].map(e => ({ e, p: partes(e), flecha: e.querySelector('.fl'), g: null }));
function gesto(t) {
  estadoGesto(t).forEach((s, i) => {
    const f = gente[i];
    f.e.style.opacity = s.activa ? 1 : .42;
    pasos[i].classList.toggle('on', s.activa);
    if (f.flecha) f.flecha.style.opacity = s.flecha;
    const llave = s.g + '|' + s.vaiven;
    if (f.g === llave) return;
    f.g = llave;
    const v = valores(s.g); v.tr.bolsa = bolsa(s.g, s.vaiven); pinta(f.p, v);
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
if (quieto) gente.forEach((f, i) => { f.e.style.opacity = 1; const g = POSES[i]; const v = valores(g); v.tr.bolsa = bolsa(g, 0); pinta(f.p, v); if (f.flecha) f.flecha.style.opacity = 1; });
requestAnimationFrame(cuadro);
}
(window.LAMINAS = window.LAMINAS || {})['biceps'] = { css, html, abre, mini: { vb: '72 62 330 520', marco: laminaPrincipal, prepara: svg => { const p = [...svg.querySelectorAll('[data-m]')]; return t => { const v = valores(ANG[0] + (ANG[1] - ANG[0]) * cicloCodo(t)); for (const e of p) { const k = e.dataset.m; if (v.d[k] != null) e.setAttribute('d', v.d[k]); else if (v.tr[k] != null) e.setAttribute('transform', v.tr[k]); } }; } } };
})();
