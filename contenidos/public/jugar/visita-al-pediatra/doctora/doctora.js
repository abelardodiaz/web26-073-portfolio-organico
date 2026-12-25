// Todo junto: doctora + estetoscopio + movimientos. Es lo unico que necesita importar una escena.
import * as THREE from 'three';
import { crearPersonaje } from '../motor/personaje.js';
import { crearActor } from '../motor/actor.js';
import { respirar, parpadear, mirar } from '../movimientos/vida.js';
import { hablar } from '../movimientos/hablar.js';
import { alcanzar } from '../movimientos/alcanzar.js';
import { ponDedos } from '../motor/dedos.js';
import { AGARRES } from '../motor/agarres.js';
import { suave } from '../motor/mezcla.js';
import { crearEstetoscopio } from '../objetos/estetoscopio.js';
import { DOCTORA } from './ajustes.js';
import { POSTURAS, mirarA } from './movimientos.js';
export function crearDoctora(datos, { ajustes = DOCTORA, textura, lienzo, quieto = false, repinta } = {}) {
  const per = crearPersonaje(datos, { ajustes, textura }), est = crearEstetoscopio(per, { colores: ajustes.esteto }), voz = hablar(), ve = mirarA(per), mano = { R: alcanzar(per, 'R'), L: alcanzar(per, 'L') }, meta = { R: null, L: null }, peso = { R: 0, L: 0 }, ult = {}; let orejas = 0, enMano = 0, cola = 0, vc = 0;
  const gx = new THREE.Vector3(), ga = new THREE.Vector3(); let hay = false;
  const actor = crearActor(per, { postura: POSTURAS.espera, capas: [respirar(), parpadear(), mirar(), ve, voz], quieto });
  const pinta = () => { if (lienzo) { per.cara(lienzo); repinta ? repinta() : textura.needsUpdate = true; } }; pinta();
  const d = {
    per, grupo: per.grupo, est, actor, voz,
    postura(n) { d.enPostura = n; actor.postura(typeof n === 'string' ? POSTURAS[n] : n); }, enPostura: 'espera',
    siente(n) { actor.siente(n); }, di(texto, o) { return voz.di(texto, o); },
    mira(punto) { ve.a = punto; },
    // lleva una mano a un punto (ver alcanzar.js). null = la suelta. Si el punto es un Vector3 que se mueve, la mano lo sigue.
    lleva(lado, m) { meta[lado] = m; if (m) ult[lado] = m; },
    // estetoscopio: 'cuello' | 'mano' (lo muestra) | 'puesto' (en oidos y mano)
    esteto(donde) { orejas = donde === 'puesto' ? 1 : 0; enMano = donde === 'cuello' ? 0 : 1; },
    // un paso de tiempo, en segundos. Devuelve false si una mano no alcanza su punto.
    paso(dt) {
      const cambia = actor.paso(dt), r = 1 - Math.exp(-dt * 5.5); let llega = true;
      for (const l of ['R', 'L']) { peso[l] += ((meta[l] ? 1 : 0) - peso[l]) * r; if (Math.abs((meta[l] ? 1 : 0) - peso[l]) < .002) peso[l] = meta[l] ? 1 : 0; if (peso[l] > 0 && ult[l]) { const p = peso[l], ok = mano[l]({ ...ult[l], peso: p * p * (3 - 2 * p) }); if (meta[l]) llega = ok && llega; } }
      est.orejas += (orejas - est.orejas) * (1 - Math.exp(-dt * 4)); est.mano += (enMano - est.mano) * (1 - Math.exp(-dt * 6)); ponDedos(per, est.lado, AGARRES.campana.forma, suave(est.mano));   // pulgar, índice y medio agarran la campana
      // la coleta se mece tantito cuando mueve la cabeza
      per.huesos.head.getWorldPosition(gx); const vel = hay && dt > 0 ? L((gx.x - ga.x) / dt, 1.2) : 0; ga.copy(gx); hay = true; vc += (-vel * 60 - cola * 46 - vc * 7) * dt; cola += vc * dt; const q = quieto ? 0 : cola * .5; for (const n of ['cola1', 'cola2', 'cola3']) if (per.huesos[n]) per.huesos[n].rotation.z = q;
      if (est.grupo.visible) est.actualiza(); if (cambia) pinta(); return llega;
    },
    // salta directo a como va a quedar (para fotos o para empezar ya acomodada)
    listo(n = 150) { for (let i = 0; i < n; i++) d.paso(1 / 50); pinta(); },
  };
  return d;
}
const L = (x, m) => Math.min(m, Math.max(-m, x));
