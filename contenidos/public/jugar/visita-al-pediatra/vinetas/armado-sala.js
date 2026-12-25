// Sala de espera: pone a cada quien en su silla y define qué hace cada acción del guion.
import { sienta } from '../movimientos/sentado.js';
import { apoyar } from '../movimientos/apoyar.js';
import * as THREE from 'three';
import { viajar } from '../mama/viaje.js';
import { gestos } from '../movimientos/gestos.js';
import { respirar, parpadear, mecerPies, temblar, rebotar } from '../movimientos/vida.js';
import './caras-sala.js';
import { conEstado } from './sala.js';
import { JUGUETES } from './juguetes.js';
import { v, amuebla, monta, montaAdulto, agenda, brincos, suave } from './comun.js';
import { ponDedos } from '../motor/dedos.js';
import { AGARRES, prende } from '../motor/agarres.js';
import * as Cuarto from '../objetos/cuarto.js'; import * as Silla from '../objetos/silla-sala.js'; import * as Mesita from '../objetos/mesita.js'; import * as Planta from '../objetos/planta.js'; import * as Letrero from '../objetos/letrero.js'; import * as Cartel from '../objetos/cartel-pregunta.js'; import * as Recepcion from '../objetos/recepcion.js'; import * as Duda from '../objetos/duda.js'; import * as Ventana from '../objetos/ventana.js';
export const LILA = { alto: '#cdd6fb', altoS: '#a5aee6', bajo: '#8b9be6', bajoS: '#6876c4' };
const PASO = .40, Z = -.3, MESA = [.33, .42];
// [módulo, x, y, z, giro, opciones]: para mover un mueble se cambia aquí. sillaP es el lugar de papá.
const MUEBLES = {
  cuarto: [Cuarto, 0, 0, 0, 0, { fondo: -.62, colores: LILA }], sillaM: [Silla, -PASO, 0, Z, 4], sillaN: [Silla, 0, 0, Z, 0, { color: '#ffcf6e' }], sillaP: [Silla, PASO, 0, Z, -4, { color: '#5cc4b4' }],
  mesita: [Mesita, MESA[0], 0, MESA[1]], letrero: [Letrero, .2, 1.70, -.598], cartel: [Cartel, -.30, 1.70, -.606], planta: [Planta, -.82, 0, -.42], recepcion: [Recepcion, -1.42, 0, -.36, 14], ventana: [Ventana, .92, 1.42, -.6, 0, { w: .5, h: .6 }],
};
// el niño se sienta en la orilla; los adultos, hasta atrás
export const LUGAR = { nino: { z: -.27, gluteo: .108 }, mama: { z: -.35 }, papa: { z: -.36 } };
export function armar({ cuadro, nino, mama, papa, quieto = false, estado = {} }) {
  conEstado(estado); const cosas = amuebla(cuadro, MUEBLES), ag = agenda(), br = brincos(cosas), alto = Silla.ASIENTO, eventos = { pop() { }, latido() { }, letras() { } }, actores = {};
  // ---- personajes
  const gesto = gestos(nino.per);   // señala, encoge los hombros, se tapa la cara
  const cad = nino.datos.huesos.find(h => h.n === 'hips').r[1], nN = papa ? { ...nino, puntos: { ...nino.puntos, sobreCabeza: ['head', 0, 1.25, 0] } } : nino, N = actores.nino = monta(cuadro, nN, { x: 0, z: LUGAR.nino.z, giro: 2, postura: sienta(cad, alto, { gluteo: LUGAR.nino.gluteo, atras: 0 }), capas: [temblar(), rebotar(), respirar(), mecerPies(), parpadear(), gesto.capa], despues: () => { ap(1); }, quieto }), ap = apoyar(nino.per), manoN = { L: viajar(nino.per, 'L'), R: viajar(nino.per, 'R') };
  const adulto = (p, q, x, giro) => { const a = actores[q] = montaAdulto(cuadro, p, { x, z: LUGAR[q].z, giro }); a.m.sienta(alto); return a; }, M = adulto(mama, 'mama', -PASO, 10), P = papa ? adulto(papa, 'papa', PASO, -10) : null, duda = cuadro.pon(Duda.crear());
  // ---- juguetes
  const jug = {}; for (const [n, j] of Object.entries(JUGUETES)) { const o = cosas[n] = jug[n] = j.modulo.crear(); o.casa = v(MESA[0] + j.mesa[0], Mesita.ALTO + .001, MESA[1] + j.mesa[1]); o.giro = j.mesa[2] * Math.PI / 180; o.grupo.position.copy(o.casa); o.grupo.rotation.y = o.giro; cuadro.pon(o); }
  let lleva = null, vuelo = 0, agarra = 0, gana = 0; const llega = new THREE.Object3D(); const dest = v(), arriba = v(), tmp = v(), caraM = v(), caraN = v(), orden = Object.keys(jug);
  const elige = n => { estado.juguete = n; };
  const acciones = {
    cara: (q, c) => actores[q]?.siente(c),
    letrero() { br.toca('letrero'); eventos.letras('¡7!', cosas.letrero.grupo.position); },
    duda() { ag.luego(.7, () => { duda.ver = true; }); }, pregunta() { ag.borra(); duda.ver = false; eventos.pop(duda.grupo.position); gesto.haz('encoge', { dura: 1.9 }); },
    mano() { M.m.toca(nino.per, 'mano'); },
    toma() { const n = estado.juguete ||= turnoAro(); lleva = jug[n]; vuelo = 0; gesto.suelta(); M.m.suelta(); ag.luego(1.6, () => M.m.toca(nino.per, 'hombro')); eventos.pop(lleva.casa); },
    turno() { cosas.letrero.pon(8, true); br.toca('letrero'); const junto = (x, y) => eventos.letras('¡ding!', cosas.letrero.grupo.localToWorld(v(x, y, 0))); junto(-.26, .15); ag.luego(.45, () => junto(.30, .02)); },
    // con el juguete en una mano, la otra señala el letrero. Al encogerse de hombros no lo suelta
    apunta() { gesto.haz('senala', { lado: 'L', a: () => cosas.letrero.grupo.position, por: [.42, .9, .12], alza: .86, tarda: .62, dura: 2 }); }, masOMenos() { gesto.haz('encoge', { manos: false, dura: 1.1 }); },
    limpia() { gesto.limpia(); ag.borra(); delete estado.juguete; duda.ver = false; M.m.suelta(); agarra = vuelo = 0; if (lleva) { lleva.grupo.position.copy(lleva.casa); lleva.grupo.rotation.set(0, lleva.giro, 0); lleva.abre?.(0); lleva = null; } cosas.letrero.pon(7); N.siente('nervios'); M.siente('tierna'); P?.siente('amable'); },
  };
  // mientras se escoge, el aro va pasando de un juguete a otro
  const turnoAro = () => orden[Math.floor(ag.t / 1.1) % orden.length], centro = (o, y) => () => o === lleva && vuelo > 0 ? [] : [tmp.set(0, y, 0).applyMatrix4(o.grupo.matrixWorld).clone()], cosa = (n, y, r) => ({ id: n, puntos: () => [cosas[n].grupo.localToWorld(v(0, y, 0))], radio: r, hace: () => br.toca(n) });
  const tocables = [
    { id: 'duda', puntos: () => [duda.grupo.position], radio: .1, hace: () => duda.ver, ventaja: .4 },
    { id: 'juguete', puntos: () => [jug[turnoAro()].grupo.localToWorld(v(0, .06, 0))], radio: .07, hace: () => { elige(turnoAro()); return true; }, ventaja: 1 },
    // tocar un juguete también contesta lo que se pide: para = 'juguete'
    ...orden.map(n => ({ id: n, para: 'juguete', puntos: centro(jug[n], .06), radio: .075, hace: () => { if (!lleva) { elige(n); br.toca(n); } return true; }, ventaja: .5 })),
    cosa('letrero', 0, .16), cosa('cartel', 0, .17), cosa('planta', .35, .2), { ...cosa('recepcion', Recepcion.ALTO, .2), hace: () => { eventos.letras('¡tin!', cosas.recepcion.grupo.localToWorld(v(.24, Recepcion.ALTO + .05, .08))); return true; } },
  ];
  // a dónde voltean cuando alguien habla. La página lo llama con cada renglón; con null vuelven a lo suyo.
  let habla = null; const alHablar = r => { habla = r?.quien || null; };
  return {
    actores, cosas, acciones, eventos, tocables, alHablar, estado,
    // cuando sale el 8, los globos no lo tapan (parado, solo el de papá le quedaría encima)
    cuida: (acostado, quien) => cosas.letrero.numero === 8 && (acostado || quien === P) ? { p: cosas.letrero.grupo.position, w: .40, h: .32 } : null,
    paso(dt) {
      ag.paso(dt);
      // miradas: entre la cámara y la persona, para que nunca queden de perfil
      caraN.copy(N.punto(nino.puntos.boca)); caraM.copy(M.punto(mama.puntos.boca)); const juega = lleva && vuelo >= 1;
      N.mira(habla === 'mama' ? tmp.copy(caraM).add(v(.0, .05, .34)).clone() : habla === 'papa' ? P.punto(papa.puntos.boca).add(v(0, .05, .4)) : juega && !habla ? tmp.copy(lleva.grupo.position).add(v(0, .1, .35)).clone() : null);
      M.mira(nino.per, .6); P?.mira(nino.per, .7);
      N.paso(dt);
      // el juguete salta a sus manos y ahí se queda
      if (lleva) {
        vuelo = Math.min(1, vuelo + dt / .75); agarra = Math.max(0, vuelo - .1) / .9; agarra *= agarra * (3 - 2 * agarra); const ch = nino.per.huesos.hips, k = vuelo * vuelo * (3 - 2 * vuelo), g = lleva.grupo, bota = Math.max(0, Math.sin(ag.t * 5)) * .012 * (gana = juega ? suave(gana, 1, 4, dt) : 0);
        ch.localToWorld(dest.set(0, lleva.esCuento ? .115 : .10, lleva.esCuento ? .2 : .19)); dest.y += bota; g.position.lerpVectors(lleva.casa, dest, k); g.position.y += Math.sin(Math.PI * k) * .22;
        const fin = lleva.esCuento ? [-.95, 0, 0] : [0, -.35 + Math.sin(ag.t * 2.3) * .16 * gana, Math.sin(ag.t * 5) * .06 * gana]; g.rotation.set(fin[0] * k, lleva.giro + ((lleva.esCuento ? 2 * Math.PI : fin[1]) - lleva.giro) * k, fin[2] * k); lleva.abre?.(Math.max(0, k * 2 - 1)); g.updateMatrixWorld(true);
        // las manos van a donde va a caer el juguete: no lo persiguen mientras da la vuelta ni mientras brinca por el toque
        llega.position.copy(dest); llega.rotation.set(fin[0], lleva.esCuento ? 0 : fin[1], fin[2]); llega.updateMatrixWorld(true);
        if (agarra > .01) for (const [l, s] of [['L', 1], ['R', -1]]) { const a = AGARRES.juguetes[estado.juguete][l]; manoN[l]({ ...prende(llega, a), codo: [.8 * s, -1, -.1], medio: lleva.esCuento && { dedos: v(-.55 * s, -.5, .65), palma: v(-.85 * s, .3, -.4) } }, agarra); ponDedos(nino.per, l, a.forma, agarra); }
      }
      gesto.paso(); M.paso(dt); P?.paso(dt);
      duda.grupo.position.copy(N.punto(nino.puntos.sobreCabeza)).add(papa ? v(.02, .09, .1) : v(.15, .02, .1)); duda.paso(dt, ag.t, cuadro.cam); br.paso(dt);
    },
  };
}
