// Puerta con marco, ventanita, manija y letrero. abre(k): 0 cerrada, 1 abierta hacia adentro. La bisagra está del lado "bisagra" (1 = derecha).
// Va pegada a una pared con hueco (pared-puerta.js). toca = punto donde se dan los golpecitos, en medidas de la puerta.
import * as THREE from 'three';
import { caja, cilindro, bola, tubo, torno, col, en, junta } from '../motor/formas.js';
import { pieza, lamina } from '../motor/material.js';
import { trazaCorazon } from './cartel.js';
export function crear({ w = .66, h = 1.72, color = '#ff8c78', marco = '#fff6ea', bisagra = 1, letrero = 'Doctora' } = {}) {
  const g = new THREE.Group(), a = .055, m = [col(en(caja(w + a * 2, a, .09, .012), 0, h + a / 2, .02), marco)]; for (const s of [-1, 1]) m.push(col(en(caja(a, h + a, .09, .012), s * (w / 2 + a / 2), (h + a) / 2, .02), marco)); g.add(pieza(junta(m), { tinta: '#4a3560', sinSombra: true }));
  const hoja = new THREE.Group(); hoja.position.set(bisagra * w / 2, 0, 0); g.add(hoja); const x = -bisagra * w / 2, H = h - .006, o = [col(en(caja(w - .008, H, .04, .008), x, H / 2, -.022), color), col(en(caja(w * .7, H * .3, .012, .006), x, H * .25, 0), '#ffa08c'), col(en(caja(w * .7, .02, .012, .004), x, H * .455, 0), '#ffa08c')];
  const mx = x - bisagra * (w / 2 - .065), my = .78; o.push(col(en(cilindro(.03, .012, .004, 22), mx, my, 0, 90), '#ffcf4a'), col(tubo([[mx, my, .01], [mx, my, .045], [mx + bisagra * .02, my, .055], [mx + bisagra * .095, my, .052]], .0105, 20, 10), '#ffcf4a'));
  hoja.add(pieza(junta(o), { tinta: '#5a2b45' }));
  const l = lamina(w * .62, .24, 460, (c, W, Hh) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(4, 4, W - 8, Hh - 8, 34); c.fill(); c.lineWidth = 7; c.strokeStyle = '#5a2140'; c.stroke(); trazaCorazon(c, W / 2, Hh * .36, .98); c.fillStyle = '#f2505a'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#7a1f38'; c.stroke(); c.fillStyle = '#5a2140'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 62px "Baloo 2", system-ui, sans-serif'; c.fillText(letrero, W / 2, Hh * .765); });
  l.position.set(x, 1.3, .0025); hoja.add(l); let k = 0;
  return { grupo: g, hoja, w, h, repinta: l.userData.pinta, toca: new THREE.Vector3(x, .86, 0), manija: new THREE.Vector3(mx, my, .05), abre(q) { k = q; hoja.rotation.y = -bisagra * q * 82 * Math.PI / 180; }, get abierta() { return k; } };
}
