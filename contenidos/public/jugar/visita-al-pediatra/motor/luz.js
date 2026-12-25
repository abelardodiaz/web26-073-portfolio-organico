// La luz del cuarto: un solo sol para personajes, objetos y paredes. Todo lo que recibe sombra lee de aquí.
import * as THREE from 'three';
import { LUZ } from './dibujo.js';
export const rgb = h => new THREE.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
export { LUZ } from './dibujo.js';
export const SOMBRA = /*glsl*/`
uniform vec3 uSol; uniform mat4 uSomM; uniform highp sampler2D uSomT; uniform float uSomPx;
float pa(float d){ float a = fwidth(d) * .7 + 1e-5; return smoothstep(-a, a, d); }
float li(float d, float w){ float a = fwidth(d) * .8 + 1e-5; return 1. - smoothstep(w - a, w + a, abs(d)); }
float visible(vec3 P, vec3 N, float sesgo){
  vec4 q = uSomM * vec4(P + N * sesgo, 1.); vec3 s = q.xyz * .5 + .5; if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1. || s.z > 1.) return 1.; float r = 0.;
  for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i % 3) - 1., float(i / 3) - 1.) * uSomPx * 1.1; r += step(s.z - .0012, texture2D(uSomT, s.xy + o).r); }
  return r / 9.;
}`;
