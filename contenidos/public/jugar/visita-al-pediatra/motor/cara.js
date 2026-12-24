// Cara dibujada en un lienzo que se pega a la cabeza. Ojos, cejas, nariz, boca y rubor van cada uno en su funcion.
// Unidades: milimetros, con el origen entre los dos ojos. Los dos lados usan el mismo dibujo reflejado: por eso sale pareja.
export const CARA = { x0: -.125, y0: .875, lado: .25, ojoY: .994 };
// Estilo: lo que distingue la cara de un personaje de la de otro. Este es el del niño; los demas cambian solo algunos numeros.
export const ESTILO = {
  ojo: { x: 51, y: 0, ancho: 1.6, alto: 1.6, grosor: 1, pestanas: 0 }, ceja: { x: 52, y: -47, k: 1.35, grosor: 1, largo: 1 },
  nariz: 0, boca: { y: 68, linea: '#7a2c30', labio: null }, rubor: { x: 66, y: 42, rayitas: true },
};
const T = (a, b, t) => a + (b - a) * t, L = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const TINTA = '#2b1a24';

// trazo de tinta con grosor variable sobre una curva
function trazo(g, p, gros, color) {
  const n = 24, A = [], B = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    const x = a * p[0] + b * p[2] + c * p[4] + d * p[6], y = a * p[1] + b * p[3] + c * p[5] + d * p[7];
    let dx = u * u * (p[2] - p[0]) + 2 * u * t * (p[4] - p[2]) + t * t * (p[6] - p[4]), dy = u * u * (p[3] - p[1]) + 2 * u * t * (p[5] - p[3]) + t * t * (p[7] - p[5]);
    const l = Math.hypot(dx, dy) || 1, [w, z] = gros(t); dx /= l; dy /= l; A.push([x - dy * w, y + dx * w]); B.push([x + dy * z, y - dx * z]);
  }
  g.beginPath(); A.concat(B.reverse()).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = color; g.fill();
}

// feliz: en la primera mitad se cierra el parpado y en la segunda se arquea
export function dibujaOjo(g, lado, e, col, est = ESTILO) {
  const O = est.ojo;
  const s = lado > 0 ? 'I' : 'D', f0 = L(e['feliz' + s]), fe = L(f0 * 2 - 1), ab = L(e['abre' + s], 0, 1.25) * (1 - L(f0 * 2)), cie = 1 - L(ab);
  g.save(); g.translate(lado * O.x, O.y); g.scale(lado * O.ancho, O.alto);             // +x = hacia afuera
  const pico = T(-19, 12, Math.pow(cie, .85)) - (ab > 1 ? (ab - 1) * 12 : 0), inf = T(18.5, 15, cie);
  const ix = -17.5, iy = T(3, 11.5, cie), ox = 18.5, oy = T(-1, 10.5, cie);
  const sup = [ix, iy, -13.5, T(pico * 1.3, pico * 1.12, cie), 11.5, T(pico * 1.36, pico * 1.22, cie), ox, oy];
  if (ab > .06) {
    g.save(); g.beginPath(); g.moveTo(sup[0], sup[1]); g.bezierCurveTo(...sup.slice(2));
    g.bezierCurveTo(18, T(oy, inf, .75), 12.5, inf + 1, 2.5, inf + .8); g.bezierCurveTo(-7.5, inf + .6, -14.5, T(iy, inf, .85), ix, iy); g.closePath();
    g.fillStyle = '#fffdfb'; g.fill(); g.clip();
    const X = lado * e.miraX * 7 - .4, Y = e.miraY * 6 + .6, rx = 14 * e.iris, ry = 18 * e.iris;
    g.save(); g.translate(X, Y);
    let r = g.createLinearGradient(0, -ry, 0, ry); r.addColorStop(0, col.ojos[0]); r.addColorStop(.48, col.ojos[1]); r.addColorStop(1, col.ojos[2]);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = r; g.fill();
    g.save(); g.clip(); r = g.createRadialGradient(0, ry * .78, 1, 0, ry * .78, rx * .95); r.addColorStop(0, '#ffe2a6e6'); r.addColorStop(1, '#ffe2a600'); g.fillStyle = r; g.fillRect(-30, -30, 60, 60); g.restore();
    g.lineWidth = 2; g.strokeStyle = '#2a1216'; g.beginPath(); g.ellipse(0, 0, rx - .9, ry - .9, 0, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(0, -.6, 6.2 * e.pupila, 8.4 * e.pupila, 0, 0, 7); g.fillStyle = '#1b0c12'; g.fill(); g.restore();
    // sombra del parpado
    g.beginPath(); g.moveTo(sup[0], sup[1] + 5.5); g.bezierCurveTo(sup[2], sup[3] + 6, sup[4], sup[5] + 6, sup[6], sup[7] + 5.5); g.lineTo(30, -40); g.lineTo(-30, -40); g.closePath(); g.fillStyle = '#4a2a5a4d'; g.fill();
    // brillos: misma direccion en los dos ojos
    g.save(); g.translate(X, Y); g.scale(lado, 1); g.fillStyle = '#fff'; g.beginPath(); const b = 1 + (e.brillo || 0) * .32; g.ellipse(-4.9, -7.4, 4.5 * e.iris * b, 5.5 * e.iris * b, -.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(5.4, 7.2, 2.3 * b * b, 2.7 * b * b, 0, 0, 7); g.fill(); if (b > 1.02) { g.beginPath(); g.ellipse(5.6, -5.6, 1.7 * (b - 1) / .32, 2 * (b - 1) / .32, 0, 0, 7); g.fill(); } g.restore();
    g.restore();
    trazo(g, [15.5, T(oy, inf, .78), 11, inf + 1.7, 5, inf + 1.9, -4, inf + 1.3], t => [.2 + .8 * Math.sin(Math.PI * (1 - t) * .75), .2], TINTA);
  }
  if (fe > .02) trazo(g, [ix, T(11.5, 8, fe), T(-13.5, -9.5, fe), T(13.4, -8, fe), T(11.5, 9.5, fe), T(14.6, -8, fe), ox, T(10.5, 8, fe)], t => { const w = .9 + 1.7 * Math.sin(Math.PI * t); return [w * .7, w * .7]; }, TINTA);
  else {
    trazo(g, sup, t => { const w = .9 + 3.7 * O.grosor * Math.pow(Math.sin(Math.PI * Math.min(1, .08 + t * .7)), 1.2); return [w * .3, w * .9 * T(1, .62, cie)]; }, TINTA);
    trazo(g, [ox - 4, oy - T(4, 1, cie), ox - 1, oy - 1.6, ox + 1.5, oy - 1.4, ox + 4, oy - T(3, -1, cie)], t => [(1 - t) * 2, (1 - t) * 1.4], TINTA);
    for (let i = 1; i <= O.pestanas; i++) { const x = ox - 1 - i * 3.6, y = T(oy, sup[5] * .7, i * .3) + T(1, 0, cie), s = T(-1, .35, cie); trazo(g, [x, y, x + 2.2, y + s * 1.6, x + 4.2, y + s * 3.6, x + 6.4 - i * .5, y + s * (6.6 - i * .5)], t => [(1 - t) * 1.7, (1 - t) * 1.3], TINTA); }
    g.globalAlpha = .5; trazo(g, [-10, pico - T(3.4, 8, cie), -4, pico - T(6.4, 11, cie), 5, pico - T(6.4, 11, cie), 13, pico - T(.5, 9, cie)], t => [.5 * Math.sin(Math.PI * t), .5 * Math.sin(Math.PI * t)], '#9c4a45'); g.globalAlpha = 1;
  }
  g.restore();
}
export function dibujaCeja(g, lado, e, col, est = ESTILO) {
  const Q = est.ceja;
  const s = lado > 0 ? 'I' : 'D'; g.save(); g.translate(lado * Q.x, Q.y - e['ceja' + s + 'y'] * 9); g.scale(lado * Q.k * Q.largo, Q.k); g.rotate(e['ceja' + s + 'a'] * .42);
  trazo(g, [-15, 1.6, -7, -2.6, 5, -4.6, 17, 1.6], t => { const w = 2.7 * Q.grosor * Math.pow(Math.sin(Math.PI * (.14 + t * .8)), .6); return [w * .7, w]; }, col.cejas); g.restore();
}
export function dibujaNariz(g, est = ESTILO) { g.save(); g.translate(0, est.nariz); trazo(g, [-1.8, 38, -2.6, 40.8, .2, 42, 3, 40.4], t => [.95 * Math.sin(Math.PI * t), .35 * Math.sin(Math.PI * t)], '#c4705a'); g.restore(); }
export function dibujaRubor(g, e, col, est = ESTILO) {
  const { x: RX, y: RY, rayitas } = est.rubor;
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * RX, RY); g.scale(1, .6); const r = g.createRadialGradient(0, 0, 2, 0, 0, 24); r.addColorStop(0, col.rubor + Math.round(L(.62 * e.rubor) * 255).toString(16).padStart(2, '0')); r.addColorStop(1, col.rubor + '00'); g.fillStyle = r; g.fillRect(-26, -26, 52, 52); g.restore();
    g.globalAlpha = L(e.rubor * 1.1 - .1); for (let i = 0; rayitas && i < 2; i++) { const x = s * RX - 3 + i * 6; trazo(g, [x - 1.4, RY + 4, x - .7, RY + 1.6, x, RY - .6, x + .9, RY - 3], t => [.75 * Math.sin(Math.PI * t), .75 * Math.sin(Math.PI * t)], '#dd6452'); } g.globalAlpha = 1;
  }
}
// Boca continua: cualquier mezcla de abierta, cerrada, sonrisa, redonda u ondulada sale sin brincos.
// bocaW medio ancho, bocaA cuanto abre, bocaC comisuras (+ sonrie, - triste), bocaO 0 sonrisa a 1 redonda, onda labio tembloroso, ondaF en que va la onda
const bez = (p, n, s) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, m = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [s * m.reduce((a, k, j) => a + k * p[j][0], 0), m.reduce((a, k, j) => a + k * p[j][1], 0)]; });
export function dibujaBoca(g, e, est = ESTILO) {
  const Bo = est.boca;
  const w = e.bocaW, a = Math.max(0, e.bocaA), c = e.bocaC, o = L(e.bocaO), s = L(a / 6), q = s * s * (3 - 2 * s), mm = (A, B, t) => A.map((p, i) => [T(p[0], B[i][0], t), T(p[1], B[i][1], t)]);
  const k = T(c * .6, -c * .25, q), ym = -.25 * c + .75 * k, bm = ym + a, K = .5523, cy = a * .42, ry = a * .6;
  const arr = [[w, -c], [w * .725, (k - c) / 2], [w * .3625, (3 * k - c) / 4], [0, ym]], aba = mm(arr, [[w, -c], [w * .96, bm * .62], [w * .5, bm], [0, bm]], q);
  const sup = mm(arr, [[w, cy], [w, cy - K * ry], [K * w, cy - ry], [0, cy - ry]], o), inf = mm(aba, [[w, cy], [w, cy + K * ry], [K * w, cy + ry], [0, cy + ry]], o);
  const on = (e.onda || 0) * 2.6, une = p => [...bez(p, 20, -1), ...bez(p, 20, 1).reverse().slice(1)].map(([x, y]) => [x, y + on * Math.sin(x / w * 6 + (e.ondaF || 0)) * (1 - Math.abs(x / w) ** 3 * .5)]);
  const A = une(sup), B = une(inf), abre = L(a / 1.2); g.save(); g.translate(0, Bo.y);
  if (abre > 0) {
    const f = () => { g.beginPath(); A.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); [...B].reverse().forEach(p => g.lineTo(...p)); g.closePath(); };
    g.globalAlpha = abre; f(); g.fillStyle = '#7c1f2c'; g.fill(); g.save(); f(); g.clip();
    const lb = T(bm, cy + ry, o); g.fillStyle = '#ee7a7a'; g.beginPath(); g.ellipse(0, lb + a * .04, w * .68, Math.max(1.5, a * .4), 0, 0, 7); g.fill();
    const di = L((a - 3) / 3) * L(1 - o * 2); if (di > 0) { g.globalAlpha = di; g.fillStyle = '#fffaf5'; g.beginPath(); g.moveTo(-w - 2, -40); A.forEach(p => g.lineTo(p[0], p[1] + Math.min(3.2, a * .24) * (1 - (p[0] / w) ** 4 * .6))); g.lineTo(w + 2, -40); g.closePath(); g.fill(); }
    g.restore(); g.globalAlpha = abre; f(); g.lineWidth = T(1.8, Bo.labio ? 2.1 : 1.3, q); g.strokeStyle = Bo.labio || '#5c1c2a'; g.stroke();
  }
  if (abre < 1) { g.globalAlpha = 1 - abre * .9; const n = A.length - 1, gr = i => (.5 + .75 * Math.sin(Math.PI * i / n)) * 1.02; g.beginPath(); A.forEach((p, i) => i ? g.lineTo(p[0], p[1] - gr(i)) : g.moveTo(p[0], p[1] - gr(i))); for (let i = n; i >= 0; i--) g.lineTo(A[i][0], A[i][1] + gr(i)); g.closePath(); g.fillStyle = Bo.linea; g.fill();
    if (Bo.labio) { g.globalAlpha = (1 - abre) * .6; trazo(g, [-w * .34, ym + 5, -w * .15, ym + 6.4, w * .15, ym + 6.4, w * .34, ym + 5], t => { const q = .95 * Math.sin(Math.PI * t); return [q, q]; }, Bo.labio); } }
  g.restore();
}
// gota de sudor del susto: 0 no hay, 1 completa; gotaY va bajando
export function dibujaGota(g, e) {
  const k = L(e.gota || 0); if (k < .02) return; const r = 6.6 * k;
  g.save(); g.globalAlpha = L(k * 2); g.translate(86, -4 + (e.gotaY || 0) * 34); g.beginPath(); g.moveTo(0, -r * 2.1); g.bezierCurveTo(r * .35, -r * 1.1, r, -r * .5, r, r * .15); g.arc(0, r * .15, r, 0, Math.PI); g.bezierCurveTo(-r, -r * .5, -r * .35, -r * 1.1, 0, -r * 2.1); g.closePath();
  g.fillStyle = '#a9e4ff'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#2b5f93'; g.stroke(); g.beginPath(); g.ellipse(-r * .35, r * .1, r * .2, r * .42, .2, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore();
}
export function dibujaCara(g, px, e, col, est = ESTILO, C = CARA) {
  const k = px / (C.lado * 1000); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px); g.setTransform(k, 0, 0, k, px / 2, (C.y0 + C.lado - C.ojoY) * 1000 * k); g.lineJoin = g.lineCap = 'round';
  dibujaRubor(g, e, col, est); dibujaNariz(g, est); for (const l of [1, -1]) { dibujaOjo(g, l, e, col, est); dibujaCeja(g, l, e, col, est); } dibujaBoca(g, e, est); dibujaGota(g, e);
}
