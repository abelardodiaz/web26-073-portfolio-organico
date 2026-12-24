// La pregunta que trae en la cabeza: nubecita con "?" que flota y voltea a la cámara. ver = true la enseña.
import * as THREE from 'three';
import { lamina } from '../motor/material.js';
export function crear({ tam = .2, signo = '?' } = {}) {
  const g = new THREE.Group(), l = lamina(tam, tam, 300, (c, W, H) => {
    const k = W / 200, B = [[100, 96, 52], [58, 104, 34], [142, 104, 34], [76, 66, 36], [126, 64, 38], [84, 132, 32], [122, 132, 32]], P = [[40, 158, 13], [22, 180, 8]], pinta = (d, f) => { c.fillStyle = f; for (const [x, y, r] of [...B, ...P]) { c.beginPath(); c.arc(x * k, y * k, (r + d) * k, 0, 7); c.fill(); } };
    pinta(5, '#1c1a33'); pinta(0, '#ffffff'); c.fillStyle = '#f2505a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${108 * k}px "Baloo 2", system-ui, sans-serif`; c.fillText(signo, 100 * k, 104 * k);
  }); l.material.depthTest = false; l.renderOrder = 9; g.add(l); let k = 0; g.visible = false;
  // es un dibujo encima de la escena: no recibe sombra
  l.material.fragmentShader = 'uniform sampler2D uM; varying vec2 U; void main(){ gl_FragColor = texture2D(uM, U); }';
  return { grupo: g, ver: false, repinta: l.userData.pinta, paso(dt, t, cam) { k += ((this.ver ? 1 : 0) - k) * (1 - Math.exp(-dt * (this.ver ? 9 : 16))); g.visible = k > .02; g.quaternion.copy(cam.quaternion); l.position.y = Math.sin(t * 2.6) * .008; l.rotation.z = Math.sin(t * 1.9) * .06; g.scale.setScalar(Math.max(.001, k * (1 + Math.sin(k * Math.PI) * .18))); } };
}
