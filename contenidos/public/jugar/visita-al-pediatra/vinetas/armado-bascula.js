// La báscula: el niño ya está arriba. Se mueven poquito: los tenis salen volando, las pesas corren, el medidor baja y la estrella se pega.
import { alcanzar } from '../movimientos/alcanzar.js';
import { respirar, parpadear, temblar, rebotar } from '../movimientos/vida.js';
import { gestos } from '../movimientos/gestos.js';
import { ponDedos } from '../motor/dedos.js';
import { PARADO } from '../motor/ajustes.js';
import { POSTURAS } from '../doctora/movimientos.js';
import { DE_PIE } from '../doctora/ajustes.js';
import './caras-bascula.js';
import { JUGUETES } from './juguetes.js';
import { v, amuebla, monta, montaAdulto, agenda, brincos, suave } from './comun.js';
import * as Cuarto from '../objetos/cuarto.js'; import * as Camilla from '../objetos/camilla.js'; import * as Repisa from '../objetos/repisa.js'; import * as Regla from '../objetos/regla.js'; import * as Cartel from '../objetos/cartel.js'; import * as Ventana from '../objetos/ventana.js'; import * as Osito from '../objetos/osito.js';
import * as Bascula from '../objetos/bascula.js'; import * as Tira from '../objetos/tira-estatura.js'; import * as Banquito from '../objetos/banquito.js'; import * as Ritmo from '../objetos/cartel-ritmo.js'; import * as Planta from '../objetos/planta.js'; import * as Calcetines from '../objetos/calcetines.js'; import * as Tenis from '../objetos/tenis-sueltos.js';
const X = -1.25, Z = -.35, HOY = 1.158, ANTES = 1.10;   // la báscula; a qué altura le toca el pelo; dónde quedó la estrella del año pasado
// [módulo, x, y, z, giro, opciones]. Los de la camilla para la derecha están en el mismo lugar que en la viñeta del corazón
const MUEBLES = {
  cuarto: [Cuarto, 0, 0, 0, 0, { fondo: -.62 }], bascula: [Bascula, X, 0, Z], tira: [Tira, X - .305, Bascula.PISO, -.612, 0, { antes: ANTES }], banquito: [Banquito, X - .38, 0, -.40], ritmo: [Ritmo, X - .60, 1.42, -.608], planta: [Planta, X - 1.5, 0, -.36, 30],
  repisa: [Repisa, -.6, 1.6, -.61, 0, { w: .5 }], camilla: [Camilla, .42, 0, 0], regla: [Regla, -.17, .98, -.612], cartel: [Cartel, .02, 1.6, -.608, 0, { w: .24, h: .32 }], ventana: [Ventana, .45, 1.52, -.6, 0, { w: .4, h: .5 }], osito: [Osito, .5, Camilla.ALTO, -.12, -28],
};
const con = (o, b = DE_PIE) => { const r = structuredClone(b); for (const k in o) r[k] = { ...r[k], ...o[k] }; return r; }, P = POSTURAS;
// la doctora está del otro lado que en la viñeta del corazón: saluda y explica con la izquierda, y la derecha queda para el medidor
const BAJA = con({ brazoL: { abre: 11, codo: 20 }, brazoR: { abre: 7, codo: 16 } }), SALUDA = con({ cabeza: { ladea: 5 }, pecho: { ladea: 2 }, brazoL: P.saluda.brazoR }, BAJA), CUENTA = con({ brazoL: { ...P.explica.brazoL, abre: 18 } }, BAJA), JUNTAS = P.espera;
const MIDE = con({ columna: { inclina: 3 }, pecho: { inclina: 3 }, brazoR: { abre: 14, codo: 22, hombro: 7 }, brazoL: { abre: 11, codo: 20 } });
const TOMA = { ind: [16, 14, 8, 3], med: [18, 16, 9, 0], anu: [20, 18, 10, -4], men: [22, 20, 12, -9], pul: [72, 6, 20, 14, 12] };   // dedos encima de la paleta, pulgar abajo
const FIRME = con({ brazoL: { abre: 11, giro: 6, codo: 6, dedos: .12 }, brazoR: { abre: 11, giro: 6, codo: 6, dedos: .12 }, piernaL: { abre: .6, giro: 4 }, piernaR: { abre: .6, giro: 4 } }, PARADO);
export function armar({ cuadro, nino, doctora, mama, quieto = false, estado = {} }) {
  const cosas = amuebla(cuadro, MUEBLES), B = cosas.bascula, T = cosas.tira, ag = agenda(), D = doctora.d, eventos = { pop() { }, suena() { }, letras() { } }, actores = {}, ancho = () => cuadro.ancho > cuadro.altoPx;
  const [, grande, chica, tope] = B.grupo.children;   // las piezas que se mueven, en el orden en que las agrega bascula.js
  const gesto = gestos(nino.per), N = actores.nino = monta(cuadro, nino, { x: X, z: Z + .05, giro: 0, postura: PARADO, capas: [temblar(), rebotar(), respirar(), parpadear(), gesto.capa], quieto });
  const gD = D.grupo, base = Object.fromEntries(doctora.datos.huesos.map(h => [h.n, h.r])); gD.position.set(X + .52, 0, Z + .0); gD.rotation.set(0, -.5, 0); cuadro.pon(gD);
  actores.doctora = { per: doctora.per, ficha: doctora, lado: 1, boca: D.voz, siente: n => D.siente(n), get expresion() { return D.actor.expresion; }, punto: ([h, a, b, c]) => doctora.per.huesos[h].localToWorld(v(a - base[h][0], b - base[h][1], c - base[h][2])) };
  // mamá: con el celular parado se oye desde fuera del cuadro; acostado sí cabe, del lado izquierdo, para que los globos de la doctora tengan lugar
  const M = actores.mama = montaAdulto(cuadro, mama, { x: X - 1.05, z: .06, giro: 44 }); M.lado = -1;
  // ---- pies, tenis y juguete. El niño se comparte entre viñetas: al salir de esta (evento 'removed') se le devuelven sus tenis
  const cal = Calcetines.crear(nino.per), ten = cosas.tenis = Tenis.crear(nino.per); cuadro.pon(ten.grupo); const puestos = si => { nino.per.piezas.tenisL.visible = nino.per.piezas.tenisR.visible = si; }, copete = nino.per.huesos.copete;
  ten.grupo.addEventListener('removed', () => { puestos(true); cal.quita(); copete.scale.setScalar(1); copete.rotation.set(0, 0, 0); });
  const SUELO = { L: [v(X - .13, 0, Z + .47), .35], R: [v(X - .26, 0, Z + .40), .95] };
  const j = JUGUETES[estado.juguete]; if (j) { const o = cosas.juguete = cuadro.pon(j.modulo.crear()); o.grupo.position.set(X - .38, Banquito.ALTO, -.38); o.grupo.rotation.y = .5; o.grupo.scale.setScalar(.85); }
  const br = brincos(cosas);
  // ---- estado de lo que se mueve
  let quita = 0, quitaMeta = 0, brinco = 0, mira = null, mano = 0, manoMeta = 0, aplasta = 0, aplastaMeta = 0, movido = 0, habla = null ; const enTope = v(), pv = v(), topeEn = v(), alcanza = alcanzar(doctora.per, 'R');
  const mueve = s => { movido = Math.max(movido, ag.t + s); }, w = (o, y = 0, z = 0, x = 0) => o.localToWorld(v(x, y, z)), arriba = () => v(X + .12, 1.75, .35), suavec = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const acciones = {
    cara: (q, c) => actores[q]?.siente(c),
    saluda() { D.postura(SALUDA); ag.luego(2, () => D.postura(BAJA)); }, explica() { mira = null; D.postura(CUENTA); ag.luego(2.6, () => D.postura(BAJA)); },
    arriba() { mira = arriba; ag.luego(2.2, () => { mira = null; }); },
    quita() { quitaMeta = 1; brinco = 1; mueve(1.6); eventos.pop(N.punto(['footL', .064, .05, .06])); ag.luego(.2, () => eventos.suena('pop')); ag.luego(.75, () => eventos.suena('toc')); ag.luego(.92, () => eventos.suena('toc')); mira = () => v(X, .1, .5); },
    dedito() { cal.mueve(); mueve(3); mira = () => v(X, .05, .45); },
    estatua() { ag.luego(1.3, () => { mira = null; N.postura(FIRME); }); cal.mueve(); },
    roja() { B.pesa(20); mueve(1.2); ag.luego(.42, () => eventos.letras('¡clic!', w(B.grupo, 1.5, -.12, .06))); ag.luego(.42, () => eventos.suena('toc')); },
    amarilla() { B.pesa(22); mueve(1.4); ag.luego(.35, () => eventos.suena('toc')); ag.luego(.6, () => { eventos.letras('¡ding!', w(B.grupo, 1.6, -.12, .12)); }); },
    descansa() { N.postura(PARADO); D.postura(CUENTA); ag.luego(3.4, () => D.postura(BAJA)); },
    baja() { mira = null; N.postura(FIRME); D.postura(MIDE); manoMeta = 1; mueve(3); ag.luego(1.05, () => { B.mide(HOY); }); ag.luego(1.35, () => { aplastaMeta = 1; eventos.letras('¡plin!', w(tope, Bascula.PISO + 1.19, .05, -.13)); eventos.suena('tin'); }); },
    marca() { manoMeta = 0; D.postura(BAJA); T.marca(HOY); mueve(1.5); mira = () => v(X - .5, 1.15, .5); },
    pega() { T.pega(); mueve(1.4); eventos.pop(T.nueva.getWorldPosition(v())); eventos.suena('bien'); ag.luego(.3, () => { B.sube(); aplastaMeta = 0; N.postura(PARADO); }); },
    compara() { T.compara(); mueve(1.6); mira = () => v(X - .45, 1.12, .55); },
    sube() { mira = null; }, pone() { quitaMeta = 0; mueve(1.6); brinco = 1; ag.luego(.75, () => eventos.suena('toc')); ag.luego(.92, () => eventos.suena('toc')); },
    pregunta() { mira = null; gesto.haz('encoge', { dura: 1.5 }); },
    limpia() { ag.borra(); gesto.limpia(); quita = quitaMeta = brinco = mano = manoMeta = aplasta = aplastaMeta = 0; mira = null; B.pesa(0, true); B.sube(true); T.limpia(); D.lleva('R', null); D.esteto('cuello'); D.postura(BAJA); D.siente('amable'); N.postura(PARADO); N.siente('nervios'); M.m.suelta(); M.m.camina.k = 0; M.m.postura('espera'); M.siente('tierna'); },
  };
  const cosa = (n, y, r, extra) => ({ id: n, puntos: () => [w(cosas[n].grupo, y)], radio: r, hace: () => { mueve(1.2); eventos.suena(n === 'juguete' || n === 'osito' ? 'peluche' : 'pop'); return br.toca(n); }, ...extra });
  const tocables = [
    { id: 'tenis', puntos: () => quita > .5 ? [ten.L.position, ten.R.position].map(p => p.clone().add(v(0, .05, 0))) : [w(nino.per.huesos.footL, 0, .03, -.06), w(nino.per.huesos.footL, 0, .04), w(nino.per.huesos.footR, 0, .04)], radio: .13, ventaja: .7 },
    { id: 'roja', puntos: () => [w(B.grupo, 1.474, -.14, grande.position.x)], radio: .05 }, { id: 'amarilla', puntos: () => [w(B.grupo, 1.54, -.14, chica.position.x)], radio: .045 },
    { id: 'tope', puntos: () => [w(tope, Bascula.PISO + 1.2, -.05)], radio: .08 },
    { id: 'estrella', puntos: () => [T.hueco.getWorldPosition(v())], radio: .06, hace: () => { T.brinca(); mueve(1.2); return true; } },
    cosa('planta', .35, .18), cosa('ritmo', 0, .18), cosa('osito', .12, .11), cosa('cartel', 0, .15), ...(j ? [cosa('juguete', .05, .1)] : []),
  ];
  return {
    actores, cosas, acciones, eventos, tocables, estado, get movido() { return movido > ag.t; },
    alHablar: r => { habla = r?.quien || null; },
    listo() { },
    paso(dt) {
      ag.paso(dt); B.paso(dt); T.paso(dt); br.paso(dt); cal.paso(dt); M.per.grupo.visible = ancho();
      // tenis: uno sale primero. quita: 0 puestos, 1 en el piso
      quita += Math.sign(quitaMeta - quita) * Math.min(Math.abs(quitaMeta - quita), dt / 1.05); brinco = Math.max(0, brinco - dt / .55); const fuera = quita > 0; puestos(!fuera); if (cal.visto !== fuera) cal.ver(fuera); ten.L.visible = ten.R.visible = fuera;
      N.cuerpo.position.y = Bascula.PISO - (fuera ? Calcetines.SUELA : 0) + Math.sin(Math.PI * brinco) * .055;
      // a quién ve: lo que pida la acción; si no, a quien habla, y de estatua al frente
      const cD = actores.doctora.punto(doctora.puntos.boca), de = mira ? mira() : N.expresion === 'estatua' ? null : habla === 'mama' ? ancho() ? v(X - .9, 1.25, .6) : v(X + 1.1, 1.2, .5) : cD.clone().add(v(-.12, -.05, .28)); N.mira(de);
      N.paso(dt); gesto.paso(); aplasta = suave(aplasta, aplastaMeta, 14, dt); copete.scale.set(1 + .12 * aplasta, 1 - .5 * aplasta, 1 + .12 * aplasta);
      nino.per.grupo.updateMatrixWorld(true);
      for (const [l, s, tarda] of [['L', 1, 0], ['R', -1, .16]]) { const g = ten[l], k = suavec((quita - tarda) / (1 - .16)), [p, giro] = SUELO[l], a = pv.set(X + s * .065, Bascula.PISO + Math.sin(Math.PI * brinco) * .055 * (1 - k), Z + .05 + .03); g.position.lerpVectors(a, p, k); g.position.y += Math.sin(Math.PI * k) * .34; g.rotation.set(-Math.sin(Math.PI * k) * .9, giro * k + s * .16 * (1 - k), Math.PI * 2 * s * k * (quitaMeta ? 1 : -1)); }
      // la doctora ve al niño, el tablero o el medidor
      const verD = manoMeta ? w(tope, Bascula.PISO + 1.15, .3) : D.actor.expresion === 'atenta' && !manoMeta ? w(B.grupo, 1.46, .28) : N.punto(nino.puntos.boca).add(v(0, .04, .22)); D.mira(verD); D.paso(dt); gD.updateMatrixWorld(true);
      // la mano: sube por su lado hasta quedar más arriba que la cabeza del niño y de ahí va a la paleta; al soltar regresa por el mismo camino, para no pasarle por la cara: primero la dobla frente a su bata
      mano += Math.sign(manoMeta - mano) * Math.min(Math.abs(manoMeta - mano), dt / 1.05); if (mano > 0) { const q = suavec(mano / .34), u = suavec((mano - .2) / .42), r = suavec((mano - .54) / .46); topeEn.copy(w(tope, 1.276, -.06, .034)); enTope.set(X + .36, 1.0, Z + .24).lerp(pv.set(X + .29, 1.42, Z + .12), u).lerp(topeEn, r);
        alcanza({ punto: enTope, dedos: v(-.93 * r - .35 * (1 - r), -.12 * r + 1 - r, -.35 * r + .15 * (1 - r)), palma: v(-.1 - .9 * (1 - r), -r - .1, .05), apoyo: [.085, 0, .014], codo: [-.5, -1, .2], peso: q }); ponDedos(doctora.per, 'R', TOMA, q); gD.updateMatrixWorld(true); if (D.est.grupo.visible) D.est.actualiza(); }
      M.mira(nino.per, .5); M.paso(dt);
    },
  };
}
