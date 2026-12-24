// El cuadro de la viñeta: dibuja todo, hace las sombras y mueve la cámara entre tomas.
// Una toma es { mira: [x, y, z], alto, ancho, gira, sube }: que quepan "alto" y "ancho" metros en la parte libre de la pantalla.
import * as THREE from 'three';
import { LUZ } from './luz.js';
import { resorte } from './mezcla.js';
export function crearCuadro({ canvas, sombra = 2048, centroLuz = [.05, .85, .1], radioLuz = 1.02, lente = 24, sol = [.40, .64, .66] }) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.setClearColor(0x7fc3d2, 1);
  const s = new THREE.Scene(), prof = new THREE.DepthTexture(sombra, sombra, THREE.UnsignedIntType); prof.minFilter = prof.magFilter = THREE.NearestFilter;
  const rt = new THREE.WebGLRenderTarget(sombra, sombra, { depthTexture: prof }), lc = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 5), cen = new THREE.Vector3(); LUZ.uSomT.value = prof; LUZ.uSomPx.value = 1 / sombra;
  const base = { sol, centroLuz, radioLuz };
  const plano = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), cam = new THREE.PerspectiveCamera(lente, 1, .1, 20); cam.layers.enable(1); let toma = null, vez = false;
  const llano = t => ({ x: t.mira[0], y: t.mira[1], z: t.mira[2], alto: t.alto, ancho: t.ancho, gira: t.gira || 0, sube: t.sube || 0 }), v = new THREE.Vector3();
  const e = {
    r, cam, escena: s, ancho: 1, altoPx: 1, sup: 0, inf: 0, quieto: false, ahorra: false,
    pon(o) { s.add(o.grupo || o); return o; },
    // cada cuarto trae su sol: de dónde viene, y qué pedazo del cuarto alcanza la sombra. El brillo de la orilla va del lado contrario
    luz(l = {}) { const { sol, centroLuz, radioLuz: k } = { ...base, ...l }; LUZ.uSol.value.set(...sol).normalize(); LUZ.uBordeD.value.set(-Math.sign(sol[0]) * .72, .3, -.62).normalize(); lc.left = lc.bottom = -k; lc.right = lc.top = k; lc.far = Math.max(5, 2.4 + k * 2.6); lc.updateProjectionMatrix();
      lc.position.copy(cen.set(...centroLuz)).addScaledVector(LUZ.uSol.value, Math.max(2.4, k * 2.2)); lc.lookAt(cen); lc.updateMatrixWorld(); LUZ.uSomM.value.multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse); },
    // saca de la escena todo lo que no esté en "queda" y regresa una función que libera su memoria (se llama cuando la viñeta nueva ya está lista: así comparten sombreadores)
    vacia(queda = []) { const v = s.children.filter(o => !queda.includes(o)); s.remove(...v); return () => { for (const o of v) o.traverse(m => { m.geometry?.dispose(); for (const t of [m.material].flat()) if (t) { for (const u of Object.values(t.uniforms || {})) if (u.value?.isCanvasTexture) u.value.dispose(); t.dispose(); } }); }; },
    olvidaToma() { toma = null; }, prepara() { return r.compileAsync(s, cam); },
    toma(t, corte = false) { const n = llano(t); if (!toma) toma = resorte(n, { fuerza: 7.5, freno: .95 }); toma.ve(n); if (corte || e.quieto) toma.salta(); },
    paso(dt) { const t = toma.paso(dt), tan = Math.tan(cam.fov * Math.PI / 360), asp = e.ancho / e.altoPx, libre = 1 - (e.sup + e.inf) / e.altoPx, d = Math.max(t.alto / 2 / tan / libre, t.ancho / 2 / tan / asp), a = t.gira * Math.PI / 180, b = t.sube * Math.PI / 180;
      cam.position.set(t.x + Math.sin(a) * Math.cos(b) * d, t.y + Math.sin(b) * d, t.z + Math.cos(a) * Math.cos(b) * d); cam.lookAt(t.x, t.y, t.z); cam.setViewOffset(e.ancho, e.altoPx, 0, -(e.sup - e.inf) / 2, e.ancho, e.altoPx); cam.updateMatrixWorld(); },
    dibuja() { if (e.ahorra && (vez = !vez)) { r.setRenderTarget(null); r.clear(); r.render(s, cam); return; } s.overrideMaterial = plano; r.setRenderTarget(rt); r.clear(); r.render(s, lc); s.overrideMaterial = null; r.setRenderTarget(null); r.clear(); r.render(s, cam); },
    // punto del mundo a pixeles de la viñeta, y cuantos pixeles mide un metro ahi
    px(p) { v.copy(p).project(cam); return [(v.x * .5 + .5) * e.ancho, (.5 - v.y * .5) * e.altoPx]; },
    escala(p) { return e.altoPx / 2 / Math.tan(cam.fov * Math.PI / 360) / v.copy(p).applyMatrix4(cam.matrixWorldInverse).z * -1; },
    tam(w, h, dpr) { e.ancho = w; e.altoPx = h; r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
  }; e.luz(); return e;
}
