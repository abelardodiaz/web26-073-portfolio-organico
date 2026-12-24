// Movimientos chiquitos que hacen que el personaje se sienta vivo. Cada uno es una capa: recibe el cuadro c y le suma algo a c.pose o c.gesto.
// c = { dt, t, pose, gesto, vida, quieto }
import { L, suma, suave } from '../motor/mezcla.js';
const S = Math.sin;
export const respirar = () => { let f = 0; return c => {
  f += c.dt * c.vida.ritmo * 6.283; const k = (S(f) + .22 * S(f * 2 - .6)) * c.vida.aire * (c.quieto ? .5 : 1);
  suma(c.pose, { columna: { inclina: -.7 * k }, pecho: { inclina: -1.5 * k }, cuello: { inclina: 1.1 * k }, cabeza: { inclina: .7 * k }, brazoL: { hombro: 1.8 * k }, brazoR: { hombro: 1.8 * k } });
}; };
export const parpadear = () => { let prox = 1.6, p = -1, doble = false; return c => {
  if (p < 0 && c.t > prox) { p = 0; doble = Math.random() < .18; }
  if (p >= 0) { p += c.dt / .19; const a = p < .38 ? 1 - p / .38 : Math.min(1, (p - .38) / .62), k = suave(a); c.gesto.abreI *= k; c.gesto.abreD *= k; const b = (1 - k) * .12; c.gesto.cejaIy -= b; c.gesto.cejaDy -= b; if (p >= 1) { p = -1; prox = c.t + (doble ? .12 : 2 + Math.random() * 2.8); doble = false; } }
}; };
// mira: casi siempre a quien juega; de vez en cuando voltea. ve(x, y) lo hace mirar un punto (-1 a 1). La cabeza sigue a los ojos, mas despacio.
export const mirar = () => {
  let mx = 0, my = 0, ox = 0, oy = 0, cx = 0, cy = 0, prox = 3.5, hasta = 0, lado = 0, vl = 0;
  const capa = c => {
    if (c.t > hasta && c.t > prox) { const f = Math.random() < .6; mx = f ? 0 : (Math.random() * 1.5 - .75) * c.vida.curioso; my = f ? 0 : Math.random() * .6 - .25; prox = c.t + (f ? 2.4 + Math.random() * 2 : .8 + Math.random() * .9); }
    if (hasta && c.t > hasta) { hasta = 0; mx = my = 0; prox = c.t + 3; }
    const r = 1 - Math.exp(-c.dt * 22), h = 1 - Math.exp(-c.dt * 5); ox += (mx - ox) * r; oy += (my - oy) * r; cx += (mx - cx) * h; cy += (my - cy) * h;
    vl += (lado - vl) * h; c.gesto.miraX = L(c.gesto.miraX + ox - cx * .55 + vl * .014, -1, 1); c.gesto.miraY = L(c.gesto.miraY + oy - cy * .5, -1, 1); suma(c.pose, { cabeza: { gira: cx * 17 + vl * .5, inclina: cy * 9, ladea: -cx * 2.5 }, cuello: { gira: cx * 6 + vl * .2 }, pecho: { gira: vl * .08 } });
  };
  // hacia donde esta la camara, en grados: ahi queda "mirarte". Si esta muy de lado, ya no voltea.
  capa.camara = g => { g = ((g + 180) % 360 + 360) % 360 - 180; const a = Math.abs(g); lado = Math.sign(g) * (a < 45 ? a : Math.max(0, 45 - (a - 45) * .9)); };
  capa.ve = (x, y, seg = 2.2, t = 0) => { mx = L(x, -1, 1); my = L(y, -1, 1); hasta = t + seg; }; return capa;
};
export const mecerPies = () => { let f = 0; return c => {
  const k = c.vida.pies * (c.quieto ? 0 : 1); f += c.dt * (1.5 + Math.min(k, 3) * 1.55); const a = 2.6 + k * 3; const m = Math.min(1, k) * a;
  suma(c.pose, { piernaL: { rodilla: S(f) * m, pie: S(f - .9) * m * .5 }, piernaR: { rodilla: S(f + 2.6) * m, pie: S(f + 1.7) * m * .5 } });
}; };
export const temblar = () => { let f = 0; return c => {
  const k = c.vida.tiembla * (c.quieto ? 0 : 1); if (k < .01) return; f += c.dt; const n = S(f * 47) + S(f * 61 + 1);
  suma(c.pose, { cabeza: { gira: n * .32 * k, ladea: S(f * 53) * .28 * k }, brazoL: { hombro: S(f * 44) * .5 * k }, brazoR: { hombro: S(f * 49 + 1) * .5 * k }, piernaL: { rodilla: S(f * 41) * .7 * k }, piernaR: { rodilla: S(f * 43) * .7 * k } });
  c.gesto.ondaF = f * 9; c.gesto.gotaY = f * .33 % 1; c.gesto.gota *= Math.min(1, (1 - c.gesto.gotaY) * 5, c.gesto.gotaY * 7);
}; };
// alegria que se queda: se mece y cierra los ojos de gusto cada rato
export const rebotar = () => { let f = 0; return c => {
  const k = L(c.vida.rebote) * (c.quieto ? 0 : 1); if (k < .01) { f = 0; return; } f += c.dt; const s = S(f * 5.2), g = suave((S(f * 1.05 - 1.1) - .55) * 9) * k;
  suma(c.pose, { cadera: { y: Math.abs(s) * .0035 * k, ladea: s * 1.2 * k }, pecho: { ladea: s * 1.6 * k }, cabeza: { ladea: S(f * 5.2 - .7) * 3.2 * k } });
  c.gesto.felizI = L(c.gesto.felizI + g); c.gesto.felizD = L(c.gesto.felizD + g);
}; };
