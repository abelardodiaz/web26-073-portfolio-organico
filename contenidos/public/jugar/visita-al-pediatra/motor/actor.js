// Actor: junta un personaje con su postura, su expresion y sus capas de movimiento. Todo pasa por resortes: se puede cambiar de cara a media frase.
import { TRANQUILO } from './ajustes.js';
import { EXPRESIONES, VIDA } from '../movimientos/expresiones.js';
import { resorte, suma } from './mezcla.js';
const copia = o => structuredClone(o);
export function crearActor(per, { postura, capas = [], despues, quieto = false }) {
  const cara = resorte(TRANQUILO, { fuerza: 19, freno: .85 }), cuerpo = resorte(postura, { fuerza: 11, freno: .55 }), vida = resorte(VIDA, { fuerza: 5 }); let t = 0, ex = EXPRESIONES.tranquilo, golpe = 0, huella = '', muda = 0;
  const metas = () => { const g = golpe > 0 && ex.golpe; cara.ve({ ...TRANQUILO, ...(g ? g.gesto : ex.gesto) }); cuerpo.fuerza = g ? 17 : muda > 0 ? 6 : 10; cuerpo.freno = muda > 0 && !g ? .95 : .55; cuerpo.ve(suma(copia(postura), g ? g.pose : ex.pose, quieto ? .5 : 1)); vida.ve({ ...VIDA, ...ex.vida }); };
  const a = {
    per, expresion: 'tranquilo',
    siente(n) { a.expresion = n; ex = EXPRESIONES[n]; golpe = ex.golpe ? ex.golpe.ms / 1000 : 0; metas(); },
    // cambia de postura con calma, sin rebote
    postura(p) { postura = p; muda = 1.6; metas(); },
    // devuelve true si la cara cambio y hay que repintarla
    paso(dt) {
      t += dt; if (golpe > 0 && (golpe -= dt) <= 0) metas(); if (muda > 0 && (muda -= dt) <= 0) metas();
      const c = { dt, t, pose: cuerpo.paso(dt), gesto: cara.paso(dt), vida: vida.paso(dt), quieto }; for (const f of capas) f(c);
      per.pose(c.pose); despues?.(); per.gesto = c.gesto; const h = Object.values(c.gesto).map(n => Math.round(n * 60)).join(); if (h === huella) return false; huella = h; return true;
    },
    get t() { return t; }, get golpeando() { return golpe > 0; },
  };
  metas(); return a;
}
