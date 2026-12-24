// La misma pared de cuarto.js, con un hueco para la puerta, y el cuarto que se ve del otro lado.
import * as THREE from 'three';
import * as Cuarto from './cuarto.js';
export function crear({ fondo = -.62, x = .4, w = .66, h = 1.72, hondo = 1.5, colores, dentro } = {}) {
  const g = new THREE.Group(), a = Cuarto.crear({ fondo, colores }).grupo, b = Cuarto.crear({ fondo: fondo - hondo, colores: dentro }).grupo, m = a.children[0].material; m.uniforms.uHueco = { value: new THREE.Vector4(x, w / 2, h, 0) };
  m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uHueco; void main(){ if (abs(P.x - uHueco.x) < uHueco.y && P.y < uHueco.z) discard;');
  b.position.y = -.004; g.add(a, b); return { grupo: g, interior: b, ver(v) { b.visible = v; } };
}
