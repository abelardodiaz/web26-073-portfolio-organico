// Los tenis del niño, sueltos: la misma malla que trae puesta, con su propio esqueleto, para que puedan salir volando y quedarse en el piso.
//   const t = crear(nino.per);  t.L y t.R son grupos con el centro en medio de la suela.  No pesan nada: comparten malla y pintura con él
import * as THREE from 'three';
export function crear(per) {
  const o = { grupo: new THREE.Group() }, huesos = []; o.grupo.addEventListener('removed', () => { for (const e of huesos) e.dispose(); });   // al salir de la viñeta suelta la memoria de su esqueleto
  for (const [l, s] of [['L', 1], ['R', -1]]) {
    const g = o[l] = new THREE.Group(), r = new THREE.Group(), de = per.piezas['tenis' + l], viejos = de.children[0].skeleton.bones, nuevos = viejos.map(h => { const b = new THREE.Bone(); b.position.copy(h.userData.base); return b; });
    viejos.forEach((h, i) => { const p = viejos.indexOf(h.parent); (p < 0 ? r : nuevos[p]).add(nuevos[i]); }); r.updateMatrixWorld(true); const e = new THREE.Skeleton(nuevos); huesos.push(e);
    for (const m of de.children) { const x = new THREE.SkinnedMesh(m.geometry, m.material); x.layers.mask = m.layers.mask; x.frustumCulled = false; r.add(x); x.bind(e, new THREE.Matrix4()); }
    r.position.set(-s * .065, 0, -.03); g.add(r); g.visible = false; o.grupo.add(g);
  }
  return o;
}
