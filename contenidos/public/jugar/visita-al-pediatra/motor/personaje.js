// Arma un personaje a partir de su archivo (huesos + piezas) y sus ajustes. Usa huesos normales de Three.js.
import * as THREE from 'three';
import { materiales } from './dibujo.js';
import { dibujaCara, CARA, ESTILO } from './cara.js';
import { ponDedos } from './dedos.js';
import { NINO, PARADO, TRANQUILO } from './ajustes.js';
const G = Math.PI / 180, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const D = new THREE.Vector3(Math.SQRT1_2, -Math.SQRT1_2, 0), NN = new THREE.Vector3(-Math.SQRT1_2, -Math.SQRT1_2, 0);
const CRANEO = [0, 1.035, -.006];   // centro de la cabeza del niño, de donde se abulta o se recoge el pelo
const giro = (e, g) => new THREE.Quaternion().setFromAxisAngle(e, g * G);

export function crearPersonaje(datos, { ajustes = NINO, textura } = {}) {
  const crudo = typeof datos.b64 === 'string' ? Uint8Array.from(atob(datos.b64), c => c.charCodeAt(0)).buffer : datos.b64;
  const grupo = new THREE.Group(), huesos = {}, piezas = {}, lista = [];
  for (const h of datos.huesos) { const b = new THREE.Bone(); b.name = h.n; const p = h.p < 0 ? [0, 0, 0] : datos.huesos[h.p].r; b.position.set(h.r[0] - p[0], h.r[1] - p[1], h.r[2] - p[2]); b.userData.base = b.position.clone(); huesos[h.n] = b; (h.p < 0 ? grupo : lista[h.p]).add(b); lista.push(b); }
  // de lado el ojo se veía muy angosto: mientras más de perfil está para la cámara, más se estira el de ese lado. De frente no cambia nada
  const ojo = new THREE.Vector3(), perfil = (cam, m) => { huesos.head.worldToLocal(ojo.setFromMatrixPosition(cam.matrixWorld)); const g = Math.atan2(ojo.x, ojo.z), k = Math.min(1, Math.max(0, (Math.abs(g) - .7) / .7)); m.uniforms.uPerfil.value = Math.sign(g) * k * k * (3 - 2 * k) * ajustes.perfil; m.uniformsNeedUpdate = true; };
  grupo.updateMatrixWorld(true);
  const esqueleto = new THREE.Skeleton(lista), uCara = { value: textura }, mats = {};
  for (const k in datos.piezas) {
    const m = datos.piezas[k], g = new THREE.BufferGeometry(), at = (T, o, c, n) => new THREE.BufferAttribute(new T(crudo, o, m.n * c), c, n);
    const q = new Int16Array(crudo, m.p, m.n * 3), pos = new Float32Array(m.n * 3); for (let i = 0; i < pos.length; i++) pos[i] = q[i] / (datos.escala || 25000);
    const vol = ajustes.volumen?.[k]; if (vol) for (let i = 0; i < pos.length; i++) { const c = CRANEO[i % 3]; pos[i] = c + (pos[i] - c) * vol[i % 3]; }   // más o menos pelo, sin tocar la cara
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', at(Int16Array, m.nor, 3, true)); g.setAttribute('skinWeight', at(Uint8Array, m.w, 4, true)); g.setAttribute('skinIndex', at(Uint8Array, m.b, 4, false)); g.setAttribute('aX', at(Int8Array, m.x, 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(crudo, m.i, m.ni), 1));
    const mt = mats[k] = materiales(k, ajustes.colores, uCara, { cab: datos.cabeza, cara: datos.cara, menton: datos.menton }), pieza = new THREE.Group(); pieza.name = k;
    for (const n of ['color', 'tinta']) { const s = new THREE.SkinnedMesh(g, mt[n]); s.name = k + '-' + n; if (k === 'cabeza' && n === 'color' && ajustes.perfil) s.onBeforeRender = (r, e, cam) => perfil(cam, mt.color); s.frustumCulled = false; s.bind(esqueleto, new THREE.Matrix4()); if (n === 'tinta') s.layers.set(1); pieza.add(s); }
    pieza.visible = ajustes.piezas[k] !== false; piezas[k] = pieza; grupo.add(pieza);
  }
  const per = {
    grupo, huesos, piezas, ajustes, gesto: { ...TRANQUILO },
    // pose(p): recibe puros angulos (ver PARADO en ajustes.js)
    pose(p = PARADO) {
      const tronco = (h, o = {}) => huesos[h].quaternion.copy(giro(Y, o.gira || 0).multiply(giro(X, o.inclina || 0)).multiply(giro(Z, o.ladea || 0)));
      const c = p.cadera || {}; tronco('hips', c); huesos.hips.position.copy(huesos.hips.userData.base).add(new THREE.Vector3(c.x || 0, c.y || 0, c.z || 0));
      tronco('spine', p.columna); tronco('chest', p.pecho); tronco('neck', p.cuello); tronco('head', p.cabeza);
      for (const [l, s] of [['L', 1], ['R', -1]]) {
        const pon = (n, q) => { if (s < 0) { q.y *= -1; q.z *= -1; } huesos[n + l].quaternion.copy(q); };   // el lado derecho es el espejo
        const b = { abre: 0, adelante: 0, giro: 0, codo: 0, mano: 0, gira: 0, dedos: .2, hombro: 0, ...p['brazo' + l] };
        pon('clav', giro(Z, b.hombro)); pon('arm', giro(X, -b.adelante).multiply(giro(Z, b.abre - 45)).multiply(giro(D, b.giro)));
        pon('fore', giro(NN, b.codo).multiply(giro(D, b.gira))); pon('hand', giro(Z, -b.mano));
        ponDedos(per, l, b.dedos);
        const q = { adelante: 0, abre: 0, giro: 0, rodilla: 0, pie: 0, punta: 0, ...p['pierna' + l] };
        pon('thigh', giro(X, -q.adelante).multiply(giro(Z, q.abre)).multiply(giro(Y, q.giro))); pon('shin', giro(X, q.rodilla)); pon('foot', giro(X, q.pie).multiply(giro(Z, -q.abre))); pon('toe', giro(X, -q.punta));
      }
    },
    // cara(lienzo): repinta ojos, cejas, boca y rubor con el gesto actual
    cara(lienzo) { dibujaCara(lienzo.getContext('2d'), lienzo.width, per.gesto, ajustes.colores, ajustes.estilo || ESTILO, datos.cara ? { x0: datos.cara[0], y0: datos.cara[1], lado: datos.cara[2], ojoY: CARA.ojoY } : CARA); },
    colores(nuevos) { Object.assign(ajustes.colores, nuevos); for (const k in mats) mats[k].pinta(ajustes.colores); },
  };
  for (const n in ajustes.tamano || {}) huesos[n].scale.setScalar(ajustes.tamano[n]);
  per.pose(ajustes.pose); return per;
}
