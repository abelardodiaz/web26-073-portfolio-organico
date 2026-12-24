// La puerta del consultorio: el niño de la mano de su mamá. Se mueven poquito: la mano, los golpecitos y un solo paso.
import { alcanzar } from '../movimientos/alcanzar.js';
import { ponDedos } from '../motor/dedos.js';
import { AGARRES, manoPara } from '../motor/agarres.js';
import { respirar, parpadear, temblar } from '../movimientos/vida.js';
import { pasito } from '../movimientos/pasito.js';
import { gestos } from '../movimientos/gestos.js';
import { PARADO } from '../motor/ajustes.js';
import './caras-sala.js';
import { JUGUETES } from './juguetes.js';
import { LILA } from './armado-sala.js';
import { v, amuebla, monta, montaAdulto, voz, agenda, brincos, suave } from './comun.js';
import * as Pared from '../objetos/pared-puerta.js'; import * as Puerta from '../objetos/puerta.js'; import * as Planta from '../objetos/planta.js'; import * as Bolsa from '../objetos/bolsa.js'; import * as Camilla from '../objetos/camilla.js'; import * as Cartel from '../objetos/cartel.js';
const PX = .46, W = .66, H = 1.72, F = -.62;
const MUEBLES = { pared: [Pared, 0, 0, 0, 0, { fondo: F, x: PX, w: W, h: H, colores: LILA }], puerta: [Puerta, PX, 0, F, 0, { w: W, h: H }], planta: [Planta, -.98, 0, -.45, 40], camilla: [Camilla, .45, 0, -1.42], cartelDentro: [Cartel, .33, 1.36, F - 1.488, 0, { w: .24, h: .32 }] };
export function armar({ cuadro, nino, mama, quieto = false, estado = {} }) {
  const cosas = amuebla(cuadro, MUEBLES), ag = agenda(), br = brincos(cosas), P = cosas.puerta, eventos = { pop() { }, latido() { }, letras() { } }, actores = {}, dentro = [cosas.camilla.grupo, cosas.cartelDentro.grupo, cosas.pared.interior];
  const N0 = [.06, -.27], M0 = [-.425, -.31], pasoN = pasito({ zancada: 1, tarda: .15, pie: 'R' });
  const gesto = gestos(nino.per);
  // para alcanzar la puerta con los nudillos voltea tantito el cuerpo
  const estira = c => { const k = brazo * brazo * (3 - 2 * brazo); for (const [n, g] of [['columna', 9], ['pecho', 13], ['cuello', -7], ['cabeza', -13]]) { const o = c.pose[n] ||= {}; o.gira = (o.gira || 0) + g * k; } const b = c.pose.brazoL; b.hombro = (b.hombro || 0) + 5 * k; };
  const nN = { ...nino, puntos: { ...nino.puntos }, globo: 'derecha' }, N = actores.nino = monta(cuadro, nN, { x: N0[0], z: N0[1], giro: 28, postura: PARADO, capas: [temblar(), respirar(), parpadear(), pasoN, estira, gesto.capa], quieto }), M = actores.mama = montaAdulto(cuadro, mama, { x: M0[0], z: M0[1], giro: 16 }); let kM = 0, vaM = 0;
  const V = actores.puerta = voz(() => P.grupo.localToWorld(v(-.02, 1.25 + (V.boca.activo ? .01 : 0), .03))), toca = alcanzar(nino.per, 'L'), PUNO = manoPara('L', AGARRES.toc.pega, [0, 1, 0], v(.2, .8, -.6), v(-.85, .5, 0));   // el puño hacia arriba, para que la manga no lo tape
  let abre = 0, abreMeta = 0, golpe = -1, brazo = 0, aprieta = 0, habla = null; const enc = v(), t0 = v();
  // el juguete que escogió en la sala se asoma por la bolsa de la sudadera
  const j = JUGUETES[estado.juguete], jug = j && cuadro.pon(j.modulo.crear()); if (jug) jug.bolsillo = j.bolsillo; if (jug) { cosas.juguete = jug; jug.grupo.scale.setScalar(j.bolsillo.tam); jug.bolsa = cuadro.pon(Bolsa.crear()); }
  const acciones = {
    cara: (q, c) => actores[q]?.siente(c),
    tapa() { gesto.haz('tapa'); }, destapa() { gesto.suelta(); },
    aprieta() { gesto.suelta(); M.m.deLaMano(nino.per); ag.luego(.75, () => { aprieta = 1; eventos.pop(enc); }); ag.luego(1.2, () => { aprieta = .8; }); },
    toca() { golpe = 0; }, abre() { ag.luego(.35, () => { abreMeta = 1; }); }, paso() { pasoN.en = 1; ag.luego(.35, () => { vaM = 1; M.m.postura('paso'); M.m.camina.k = 1; }); },
    limpia() { gesto.limpia(); ag.borra(); abre = abreMeta = brazo = aprieta = kM = vaM = 0; golpe = -1; pasoN.en = 0; M.m.suelta(); M.m.postura('dePie'); M.m.camina.k = 0; P.abre(0); N.siente('nervios'); M.siente('tierna'); },
  };
  const cosa = (n, y, r) => ({ id: n, puntos: () => [cosas[n].grupo.localToWorld(v(0, y, 0))], radio: r, hace: () => br.toca(n) });
  const tocables = [
    { id: 'mano', puntos: () => [enc.clone()], radio: .075, hace: () => { aprieta = Math.max(aprieta, .8); return true; }, ventaja: .6 },
    { id: 'puerta', puntos: () => [P.hoja.localToWorld(v(P.toca.x + .03, 1.02, 0)), P.hoja.localToWorld(v(P.toca.x, 1.3, 0)), P.hoja.localToWorld(v(P.toca.x + .05, .6, 0))], radio: .15, hace: () => abre < .1, ventaja: 1.1 },
    cosa('planta', .35, .18),
  ];
  return {
    actores, cosas, acciones, eventos, tocables, estado, alHablar: r => { habla = r?.quien || null; },
    paso(dt) {
      ag.paso(dt); abre = suave(abre, abreMeta, 2.6, dt); P.abre(abre); for (const d of dentro) d.visible = abre > .004; kM = suave(kM, vaM, 3, dt); aprieta *= Math.exp(-dt * 2.6);
      // un pasito: avanzan unos centímetros hacia la puerta
      N.cuerpo.position.set(N0[0] + .075 * pasoN.k, 0, N0[1] + .012 * pasoN.k - .028 * brazo); M.cuerpo.position.set(M0[0] + .07 * kM, 0, M0[1] + .02 * kM);
      const cM = M.punto(mama.puntos.boca); N.mira(habla === 'mama' || habla === 'nino' && !abreMeta ? cM.add(v(.12, -.1, .5)) : abreMeta || golpe >= 0 ? v(PX + .05, 1.15, .45) : null); M.mira(habla === 'puerta' ? v(PX, 1.25, .2) : nino.per, .55);
      N.paso(dt); gesto.paso(); M.paso(dt); nino.per.grupo.updateMatrixWorld(true);
      // donde se toca para darse la mano: la de él. Al apretar, las dos tiemblan tantito
      nino.per.huesos.handR.getWorldPosition(enc); if (aprieta > .02) for (const h of [nino.per.huesos.foreR, mama.per.huesos.foreL]) h.rotateX(Math.sin(ag.t * 30) * .03 * aprieta);
      // toc, toc, toc: el brazo sube, da tres golpecitos y baja
      if (golpe >= 0) { const g0 = golpe; golpe += dt; for (const s of [.5, .74, .98]) if (g0 < s && golpe >= s) { eventos.letras('¡toc!', nino.per.huesos.handL.getWorldPosition(v()).add(v(.17 + (s - .5) * .1, .03 + (s - .5) * .62, 0))); } if (golpe > 1.5) golpe = -1; }
      brazo = Math.min(1, Math.max(0, brazo + (golpe >= 0 && golpe < 1.25 ? dt / .45 : -dt / .5))); if (brazo > .01) { const s = golpe >= .38 && golpe < 1.1 ? Math.abs(Math.sin((golpe - .5 + .12) / .24 * Math.PI)) : 1, p = P.hoja.localToWorld(P.toca.clone().add(v(-.17, .06, .0106 + .05 * (1 - s)))); toca({ punto: p, ...PUNO, apoyo: AGARRES.toc.apoyo, codo: [.6, -1, .8], peso: brazo * brazo * (3 - 2 * brazo) }); ponDedos(nino.per, 'L', 1, brazo); }
      nino.per.grupo.updateMatrixWorld(true); V.paso(dt);
      if (jug) { const h = nino.per.huesos.spine, q = h.getWorldQuaternion(jug.bolsa.grupo.quaternion), g = jug.grupo; h.localToWorld(jug.bolsa.grupo.position.set(-.007, .001, .140)); h.localToWorld(g.position.set(...jug.bolsillo.lugar)); g.quaternion.copy(q); g.rotateY(jug.bolsillo.giro); g.rotateZ(.08); }
      br.paso(dt);
    },
  };
}
