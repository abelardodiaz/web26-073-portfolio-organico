// Pone a los personajes y los objetos en su lugar y define qué hace cada acción del guion ("saca", "acerca", "corazon"...).
import * as THREE from 'three';
import { crearActor } from '../motor/actor.js';
import { sienta } from '../movimientos/sentado.js';
import { apoyar } from '../movimientos/apoyar.js';
import { respirar, parpadear, mirar, mecerPies, temblar, rebotar } from '../movimientos/vida.js';
import { hablar } from '../movimientos/hablar.js';
import { gestos } from '../movimientos/gestos.js';
import { POSTURAS } from '../doctora/movimientos.js';
import { DE_PIE } from '../doctora/ajustes.js';
import './caras-sala.js';
import { JUGUETES } from './juguetes.js';
import { AGARRES, manoPara } from '../motor/agarres.js';
import * as Cuarto from '../objetos/cuarto.js'; import * as Camilla from '../objetos/camilla.js'; import * as Osito from '../objetos/osito.js'; import * as Ventana from '../objetos/ventana.js'; import * as Cartel from '../objetos/cartel.js'; import * as Regla from '../objetos/regla.js'; import * as Repisa from '../objetos/repisa.js'; import * as Lampara from '../objetos/lampara.js'; import * as Corazon from '../objetos/corazon.js'; import * as Sonido from '../objetos/sonido.js';

// [módulo, x, y, z, giro, opciones]: para mover un mueble se cambia aquí
const MUEBLES = {
  cuarto: [Cuarto, 0, 0, 0, 0, { fondo: -.62 }], camilla: [Camilla, .42, 0, 0, 0], ventana: [Ventana, .45, 1.52, -.6, 0, { w: .4, h: .5 }], cartel: [Cartel, .02, 1.6, -.608, 0, { w: .24, h: .32 }],
  regla: [Regla, -.17, .98, -.612, 0], osito: [Osito, .5, Camilla.ALTO, -.12, -28], lampara: [Lampara, .64, 1.56, -.05, 180], repisa: [Repisa, -.6, 1.6, -.61, 0, { w: .5 }],
};
const APUNTA = new THREE.Vector3(1, .3, 0);   // hacia dónde apuntan sus dedos cuando escucha
const LEJOS = .36;   // acostado: cuántos metros se acerca mamá al final
export function armar({ cuadro, nino, doctora, mama, quieto = false, estado = {} }) {
  const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cosas = {}; for (const [n, [m, x, y, z, g, op]] of Object.entries(MUEBLES)) { const o = cosas[n] = m.crear(op); o.grupo.position.set(x, y, z); o.grupo.rotation.y = g * Math.PI / 180; cuadro.pon(o); }
  // ---- personajes. punto([hueso, x, y, z]): un lugar del cuerpo, medido con el personaje parado, llevado al mundo
  const actores = {}, monta = (n, p, x, z, giro, a) => { const g = p.per.grupo, base = Object.fromEntries(p.datos.huesos.map(h => [h.n, h.r])); g.position.set(x, 0, z); g.rotation.y = giro * Math.PI / 180; cuadro.pon(g); return actores[n] = Object.assign(a, { per: p.per, ficha: p, punto: ([h, a, b, c]) => p.per.huesos[h].localToWorld(v(a - base[h][0], b - base[h][1], c - base[h][2])) }); };
  const gesto = gestos(nino.per), boca = hablar(), ojos = mirar(), D = doctora.d, tela = nino.tela;
  const N = monta('nino', nino, .17, .02, -8, Object.assign(crearActor(nino.per, { postura: sienta(nino.datos.huesos[0].r[1], Camilla.ALTO), capas: [temblar(), rebotar(), respirar(), mecerPies(), ojos, boca, parpadear(), gesto.capa], despues: apoyar(nino.per), quieto }), { boca, ojos }));
  monta('doctora', doctora, -.31, .0, 44, { lado: -1, boca: D.voz, siente: n => D.siente(n), get expresion() { return D.actor.expresion; } });
  // mamá está a un lado de la camilla. Con el celular parado queda fuera del cuadro (se oye su voz) y aparece en la última toma.
  // Acostado sí cabe: está en el cuarto desde el principio y al final da un pasito hacia él
  const M = mama.m, gM = mama.per.grupo; monta('mama', mama, .64, .17, -26, { boca: M.voz, siente: n => M.siente(n), get expresion() { return M.actor.expresion; }, get lado() { return final ? 1 : -1; } });
  // el juguete que escogió en la sala lo espera en la camilla
  const j = JUGUETES[estado.juguete]; if (j) { const o = cosas.juguete = cuadro.pon(j.modulo.crear()); o.grupo.position.set(.365, Camilla.ALTO, -.05); o.grupo.rotation.y = -.5; o.grupo.scale.setScalar(.85); }
  const est = D.est, co = cuadro.pon(Corazon.crear({ tam: .112 })), so = cuadro.pon(Sonido.crear(est)), campana = v(), pecho = v(), dedos = v(), palma = v(0, 0, -1), ve = v();
  const sigue = () => { const h = nino.per.huesos.chest; palma.set(0, 0, 1).transformDirection(h.matrixWorld); pecho.copy(N.punto(nino.puntos.pechoToca)).addScaledVector(palma, .009); palma.negate(); const c = AGARRES.campana, m = manoPara('R', c.frente, [1, 0, 0], palma, APUNTA); palma.copy(m.palma); dedos.copy(m.dedos); };
  // ---- acciones que puede pedir el guion
  let t = 0, cola = [], ritmo = 2.25, brinco = {}, puesto = false, final = false, cerca = 0; const ancho = () => cuadro.ancho > cuadro.altoPx; const luego = (s, f) => cola.push([t + s, f]), eventos = { pop: () => { }, latido: () => { }, suena: () => { } };
  // brazos abajo para que se vea el estetoscopio; al explicar solo mueve la mano de este lado, porque la otra toparía con el niño
  const baja = { ...DE_PIE, brazoL: { ...DE_PIE.brazoL, abre: 5, codo: 10 }, brazoR: { ...DE_PIE.brazoR, abre: 13, codo: 24 } }, cuenta = { ...baja, brazoR: { ...POSTURAS.explica.brazoR, abre: 20 } };
  const acciones = {
    cara: (q, c) => actores[q].siente(c),
    saluda() { D.postura('saluda'); luego(2, () => { if (!puesto) D.postura(baja); }); }, explica() { D.postura(cuenta); luego(2.2, () => { if (!puesto) D.postura(baja); }); },
    apunta() { gesto.haz('senala', { lado: 'R', a: () => campana, dura: 1.7 }); },
    saca() { gesto.suelta(); puesto = true; D.postura('muestra'); D.esteto('puesto'); eventos.pop(campana); },
    acerca() { sigue(); D.postura('escucha'); D.lleva('R', { punto: pecho, dedos, palma, apoyo: est.agarre, codo: [-.7, -1, -.1] }); },
    corazon() { co.ver = so.ver = true; ritmo = 2.25; }, respira() { ritmo = 1.3; }, contentos() { ritmo = 1.45; eventos.suena('bien'); }, familia() { final = true; if (ancho()) { M.postura('paso'); M.camina.k = 1; luego(1, () => { M.postura('dePie'); M.camina.k = 0; }); } co.ver = so.ver = puesto = false; D.lleva('R', null); D.esteto('cuello'); D.postura(baja); luego(ancho() ? .7 : 0, () => M.toca(nino.per, 'hombro')); },
    limpia() { gesto.limpia(); puesto = false; cola = []; ritmo = 2.25; co.ver = so.ver = false; D.lleva('R', null); D.esteto('cuello'); D.postura(baja); D.siente('amable'); N.siente('nervios'); M.suelta(); M.camina.k = 0; M.postura('dePie'); M.siente('tierna'); M.mira(nino.per, .5); final = false; cerca = 0; },
  };
  co.alLatir = () => eventos.latido(co.grupo.position);
  const toca = { corazon: () => co.toca(), osito: () => { brinco.osito = 1.5; eventos.suena('peluche'); }, cartel: () => { brinco.cartel = 1; eventos.suena('pop'); }, lampara: () => { brinco.lampara = 1; eventos.suena('pop'); }, juguete: () => { brinco.juguete = 1.3; eventos.suena('peluche'); } };
  const de = (o, y = 0) => () => [o.grupo.localToWorld(new THREE.Vector3(0, y, 0))];
  return {
    actores, cosas, est, co, acciones, eventos, toca, get puesto() { return puesto; }, get campana() { return campana; },
    // lo que se toca además de los personajes. ventaja menor que 1 = está encima de otra cosa y gana
    tocables: [
      { id: 'estetoscopio', puntos: () => [campana], radio: .06 }, { id: 'corazon', puntos: () => co.ver ? [co.grupo.position] : [], radio: .09, ventaja: .2, hace: toca.corazon },
      { id: 'osito', puntos: de(cosas.osito, .12), radio: .11, hace: toca.osito }, { id: 'cartel', puntos: de(cosas.cartel), radio: .15, hace: toca.cartel }, { id: 'lampara', puntos: de(cosas.lampara, .06), radio: .12, hace: toca.lampara },
      ...(cosas.juguete ? [{ id: 'juguete', puntos: de(cosas.juguete, .05), radio: .07, hace: toca.juguete }] : []),
    ],
    // a quién ve el niño mientras alguien habla
    alHablar(r) { if (!r) return ojos.ve(0, 0, .1, N.t); r.quien === 'nino' ? ojos.ve(r.mira ?? -.35, -.15, 30, N.t) : r.quien === 'mama' ? ojos.ve(.8, -.3, 30, N.t) : ojos.ve(-.85, -.4, 30, N.t); },
    get movido() { return co.ver; },
    listo() { cosas.cartel.repinta(); },
    paso(dt) {
      t += dt; for (const c of cola.filter(c => c[0] <= t)) c[1](); cola = cola.filter(c => c[0] > t);
      if (N.paso(dt)) { nino.per.cara(tela.c); tela.t.needsUpdate = true; } nino.per.grupo.updateMatrixWorld(true); gesto.paso(); sigue();
      ve.copy(N.punto(nino.puntos.boca)).add(v(0, .04, .3)); D.mira(ve); D.paso(dt); cerca = ancho() ? cerca + ((final ? 1 : 0) - cerca) * (1 - Math.exp(-dt * 3)) : 1; gM.visible = final || ancho(); gM.position.set(.64 + LEJOS * (1 - cerca), 0, .17); doctora.per.grupo.updateMatrixWorld(true); M.paso(dt); gM.updateMatrixWorld(true); est.campana.getWorldPosition(campana); so.paso(dt, t);
      co.ritmo += (ritmo - co.ritmo) * (1 - Math.exp(-dt * .9)); co.grupo.position.copy(N.punto(nino.puntos.corazon)); co.grupo.quaternion.copy(cuadro.cam.quaternion); co.anima(dt);
      for (const n in brinco) { const k = brinco[n] *= Math.exp(-dt * 1.7), o = cosas[n].grupo; o.rotation.z = Math.sin(t * 17) * .13 * k; const s = 1 + Math.abs(Math.sin(t * 11)) * .06 * k, e = o.userData.escala ??= o.scale.x; o.scale.set(e / s, e * s, e / s); if (k < .01) { o.rotation.z = 0; o.scale.setScalar(e); delete brinco[n]; } }
    },
  };
}
