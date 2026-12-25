// Cuánto se queda cada globo para que lo alcance a leer un niño de primero o segundo. Quien lee más rápido toca "Sigue".
import { boca } from '../movimientos/hablar.js';
export const POR_MINUTO = 60, VELOCIDAD = .82;   // palabras por minuto; velocidad a la que la página mueve la boca
const pausa = t => Math.max(1.3, t.split(' ').length / POR_MINUTO * 60 - boca(t).dura / VELOCIDAD);
// pone "pausa" en los renglones que no la traen
export const conTiempo = guion => { for (const r of guion) if (r.quien && !('pausa' in r)) Object.defineProperty(r, 'pausa', { get() { return pausa(this.texto); }, enumerable: true }); return guion; };
