// Todo junto: mamá + movimientos + gestos de cariño. Es lo único que necesita importar una escena.
import * as THREE from 'three';
import { crearPersona } from './persona.js';
import { crearActor } from '../motor/actor.js';
import { T, L, suave } from '../motor/mezcla.js';
import { respirar, parpadear, mirar } from '../movimientos/vida.js';
import { hablar } from '../movimientos/hablar.js';
import { alcanzar } from '../movimientos/alcanzar.js';
import { ponDedos } from '../motor/dedos.js';
import { AGARRES, prende } from '../motor/agarres.js';
import { viajar } from './viaje.js';
import { MAMA } from './ajustes.js';
import { POSTURAS, sentada, mirarA, amagar, pelo } from './movimientos.js';
import { sobre } from './carino.js';
import { crearManitas } from './manitas.js';
const v = (...a) => new THREE.Vector3(...a);
export function crearMama(datos, { ajustes = MAMA, textura, lienzo, quieto = false, repinta } = {}) {
  const per = crearPersona(datos, { ajustes, textura }), voz = hablar(), ve = mirarA(per), camina = amagar(), mece = pelo(per), LADOS = ['L', 'R'];
  const mano = { L: alcanzar(per, 'L'), R: alcanzar(per, 'R') }, viaja = { L: viajar(per, 'L'), R: viajar(per, 'R') }, meta = { L: null, R: null }, fila = { L: [], R: [] }, peso = { L: 0, R: 0 }, ay = { ladea: 0, inclina: 0 }; let regazo = 0, enRegazo = false, manitas = null, viejas = null, mirado = null; const ojos = v();
  // dedos y lo que se inclina para alcanzar: capa del actor
  const cierra = c => {
    const r = 1 - Math.exp(-c.dt * 5); let la = 0, inc = 0; for (const l of LADOS) { const m = meta[l]; if (m?.ayuda) { la += (m.ayuda.ladea || 0) * (l === 'L' ? -1 : 1); inc += m.ayuda.inclina || 0; } } ay.ladea += (la - ay.ladea) * r; ay.inclina += (inc - ay.inclina) * r;
    const s = (n, o) => { const d = c.pose[n] ||= {}; for (const i in o) d[i] = (d[i] || 0) + o[i]; }; s('columna', { ladea: ay.ladea * .4, inclina: ay.inclina * .4 }); s('pecho', { ladea: ay.ladea * .6, inclina: ay.inclina * .6 }); s('cabeza', { ladea: -ay.ladea * .5 });
    for (const l of LADOS) { const b = c.pose['brazo' + l]; b.dedos = T(b.dedos, .2, regazo); for (const x of fila[l]) if (x.o.cierra !== undefined) b.dedos = T(b.dedos, x.o.cierra, suave(x.p)); }
  };
  const actor = crearActor(per, { postura: POSTURAS.dePie, capas: [respirar(), parpadear(), mirar(), ve, voz, camina, cierra], quieto });
  const pinta = () => { if (lienzo) { per.cara(lienzo); repinta ? repinta() : textura.needsUpdate = true; } }; pinta();
  // manos descansando sobre sus piernas, cuando está sentada
  const enPierna = l => { const s = l === 'L' ? 1 : -1, h = per.huesos['thigh' + l]; return { ...prende(h, AGARRES.posada.mama, s), codo: [.75 * s, -.5, -.75] }; };
  const m = {
    per, grupo: per.grupo, actor, voz, camina, enPostura: 'dePie',
    // 'dePie' | 'espera' | 'saluda' | 'paso', o una postura propia
    postura(n) { m.enPostura = typeof n === 'string' ? n : 'otra'; enRegazo = false; actor.postura(typeof n === 'string' ? POSTURAS[n] : n); },
    // asiento: altura del asiento en metros. manos: false = no las pone en las piernas
    sienta(asiento = .44, { manos = true, ...o } = {}) { m.enPostura = 'sentada'; enRegazo = manos; actor.postura(sentada(asiento, o)); },
    siente(n) { actor.siente(n); }, di(texto, o) { return voz.di(texto, o); },
    // a quién mira: un personaje (lo sigue a la cara), un Vector3 del mundo, o null. cuanto: 1 voltea completa, .6 deja ver más su cara de frente
    mira(a, cuanto = 1) { mirado = a?.huesos ? a : null; ve.a = mirado ? ojos : a; ve.cuanto = cuanto; },
    // una mano a un punto (ver movimientos/alcanzar.js), o null para soltarla
    // si ya estaba en otro gesto, la mano viaja de uno al otro sin brincar. o.tarda: segundos
    lleva(l, o) { meta[l] = o; if (o) fila[l].push({ o, p: 0 }); },
    // cariño: 'hombro' | 'cabeza' (la acaricia) | 'mano' (encima de la suya, sentados). nino = su personaje (lo que devuelve crearPersonaje). Escoge sola la mano que le queda de su lado.
    toca(nino, como = 'hombro') { m.suelta(); const g = sobre(nino, como, per); m.lleva(g.lado, g); return g.lado; },
    // de la mano, los dos de pie. Mueve también el brazo de él: por eso el niño se anima ANTES que ella en cada cuadro.
    deLaMano(nino, o) { m.suelta(); manitas = crearManitas(per, nino, o); m.lleva(manitas.lado, manitas.mama); return manitas.lado; },
    suelta() { if (manitas) { viejas = manitas; manitas = null; } for (const l of LADOS) meta[l] = null; },
    // un paso de tiempo, en segundos. Devuelve false si una mano no alcanza su punto.
    paso(dt) {
      if (mirado) mirado.huesos.head.localToWorld(ojos.set(0, .1, .08));
      const cambia = actor.paso(dt), r = 1 - Math.exp(-dt * 5); let llega = true; regazo += ((enRegazo ? 1 : 0) - regazo) * r; if (Math.abs((enRegazo ? 1 : 0) - regazo) < .002) regazo = enRegazo ? 1 : 0; per.grupo.updateMatrixWorld(true);
      if (viejas) { viejas.paso(dt, false); if (viejas.peso <= 0) viejas = null; } if (manitas) manitas.paso(dt, true);
      for (const l of LADOS) {
        if (regazo > 0) { const e = enPierna(l); mano[l]({ ...e, peso: suave(regazo) }); ponDedos(per, l, e.forma, suave(regazo)); } const F = fila[l];
        // al soltar ya no lo sigue: la mano se va desde donde estaba. cada gesto va encima del anterior; cuando el nuevo ya llegó, los de abajo se quitan
        for (const x of F) { x.p = L(x.p + (meta[l] ? 1 : -1) * dt / (x.o.tarda || .8)); if (meta[l]) x.o.sigue?.(dt); const w = suave(x.p); if (w <= 0) continue; const ok = viaja[l](x.o, w); if (x.o.forma) ponDedos(per, l, x.o.forma, w); if (meta[l] === x.o) llega = ok && llega; }
        let ya = F.length - 1; while (ya > 0 && F[ya].p < 1) ya--; if (ya > 0) F.splice(0, ya); if (!meta[l]) fila[l] = F.filter(x => x.p > 0); peso[l] = F.length ? F.at(-1).p : 0;
      }
      mece(dt, quieto); if (cambia) pinta(); return llega;
    },
    // vuelve a acomodar las manos sin mover nada más (para ajustar un gesto). La usa taller/afina.mjs
    fija() { let ok = true; for (const l of LADOS) if (meta[l]) { meta[l].sigue?.(0); ok = mano[l]({ ...meta[l], peso: 1 }) && ok; } return ok; },
    // salta directo a como va a quedar (para fotos o para empezar ya acomodada)
    listo(n = 150) { let ok; for (let i = 0; i < n; i++) ok = m.paso(1 / 50); pinta(); return ok; },
  };
  return m;
}
