// "Va a caminar, pero se mueve poquito". Capa del actor: en = 1 da un solo paso corto y se queda a media zancada; en = 0 regresa.
// Devuelve en capa.k cuánto va del paso (0 a 1): quien arma la escena mueve al personaje ese poquito.
import { suma, suave } from '../motor/mezcla.js';
const S = Math.sin, PI = Math.PI;
export const pasito = ({ zancada = 1, tarda = 0, dura = .75, pie = 'R' } = {}) => {
  const otro = pie === 'R' ? 'L' : 'R'; let x = 0, esp = 0, f = 0; const capa = c => {
    if (capa.en) { esp += c.dt; if (esp > tarda) x = Math.min(1, x + c.dt / dura); } else { esp = 0; x = Math.max(0, x - c.dt / .4); }
    const k = suave(x), z = zancada * (c.quieto ? .6 : 1), alza = S(PI * k); capa.k = k; if (k < .001) return; f += c.dt * k; const m = c.quieto ? 0 : S(f * 3.4) * k;
    // el pie que avanza se levanta y cae adelante; el de atrás queda de puntitas; los brazos van al revés de las piernas
    suma(c.pose, { cadera: { y: (.01 * alza - .008 * k + .0015 * m) * z, inclina: 2 * k }, columna: { inclina: 2.5 * k * z }, ['pierna' + pie]: { adelante: (15 * k + 14 * alza) * z, rodilla: (4 * k + 34 * alza) * z, pie: -(9 * k) * z + 4 * alza }, ['pierna' + otro]: { adelante: -11 * k * z, rodilla: (9 + m * 3) * k * z, pie: 12 * k * z, punta: -10 * k * z }, ['brazo' + otro]: { adelante: 10 * k * z }, ['brazo' + pie]: { adelante: -8 * k * z }, cabeza: { inclina: -3 * k } });
  }; capa.en = 0; capa.k = 0; return capa;
};
