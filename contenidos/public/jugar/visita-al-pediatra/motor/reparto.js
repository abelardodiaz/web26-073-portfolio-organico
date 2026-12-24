// El reparto: baja y crea a cada personaje una sola vez, y lo presta a la viñeta que lo pida.
import * as THREE from 'three';
const lienzoCara = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return { c, t }; };
export function crearReparto(FICHAS, { quieto = false, avance = () => { } } = {}) {
  const bajando = {}, hechos = {}, va = {};
  const baja = async n => { const m = FICHAS[n], r = await fetch(m.archivo); if (!r.ok) throw Error(m.archivo); if (!r.body) return r.json(); const l = r.body.getReader(), p = []; va[n] = 0; for (;;) { const { done, value } = await l.read(); if (done) break; p.push(value); va[n] += value.length; avance(); } return JSON.parse(await new Blob(p).text()); };
  const R = {
    // empieza a bajarlos sin esperar; si falla, el siguiente intento vuelve a pedirlo
    pide(ns) { return Promise.all(ns.map(n => bajando[n] ||= baja(n).catch(e => { delete bajando[n]; throw e; }))); },
    async trae(ns) { const d = await R.pide(ns), o = {}; for (const [i, n] of ns.entries()) { if (!hechos[n]) { hechos[n] = FICHAS[n].crear(d[i], lienzoCara(), quieto); bajando[n] = Promise.resolve(null); await new Promise(r => setTimeout(r)); } o[n] = hechos[n]; } return o; },
    // de 0 a 1, cuánto va de lo que se pidió
    avance(ns) { let a = 0, b = 0; for (const n of ns) { a += hechos[n] ? FICHAS[n].peso : va[n] || 0; b += FICHAS[n].peso; } return Math.min(1, a / b); },
    grupo: n => hechos[n]?.per.grupo,
  }; return R;
}
