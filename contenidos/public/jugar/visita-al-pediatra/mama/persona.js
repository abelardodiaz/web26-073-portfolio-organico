// Pasa del archivo de la mamá (con nombres claros: sueter, melena, doblez...) a los nombres que entiende el motor de la doctora.
// Así usa ese mismo motor SIN cambiarlo: se puede cargar junto con la doctora y el niño.
import * as THREE from 'three';
import { crearPersonaje } from '../motor/personaje.js';
const PIEZA = { sueter: 'bata', mangaL: 'mangaBataL', mangaR: 'mangaBataR', blusa: 'filipina', botones: 'broche', collar: 'liga', tobilloL: 'piernaL', tobilloR: 'piernaR', melena: 'cola', chongo: 'cola' };
const COLOR = { sueter: 'bata', blusa: 'filipina', botones: 'broche', collar: 'liga' };
// lo que el motor trae fijo por tipo de pieza y aquí es distinto: tinta del contorno y segundo color
const TINTA = { sueter: '#3d2a6b', mangaL: '#3d2a6b', mangaR: '#3d2a6b', blusa: '#6b5568', pantalon: '#1a2450', zapatoL: '#6b3a12', zapatoR: '#6b3a12', botones: '#4d3050', collar: '#7a4a10', aretes: '#7a4a10' };
const SEGUNDO = { pantalon: 'doblez' };
const PEINADOS = ['melena', 'chongo'];
const pasa = (o, m) => Object.fromEntries(Object.entries(o).map(([k, v]) => [m[k] || k, v])), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export function crearPersona(datos, { ajustes, textura }) {
  const usa = {}; for (const k in datos.piezas) if (!PEINADOS.includes(k) || k === ajustes.peinado) usa[k] = datos.piezas[k];
  const per = crearPersonaje({ ...datos, piezas: pasa(usa, PIEZA) }, { textura, ajustes: { ...ajustes, colores: pasa(structuredClone(ajustes.colores), COLOR), piezas: pasa(ajustes.piezas, PIEZA) } });
  const col = structuredClone(ajustes.colores), piezas = {}, tintas = { ...TINTA, ...ajustes.tintas };
  for (const k in usa) { piezas[k] = per.piezas[PIEZA[k] || k]; piezas[k].name = k; if (tintas[k]) piezas[k].children[1].material.uniforms.uT.value = new THREE.Vector3(...rgb(tintas[k])); }
  const segundo = () => { for (const k in SEGUNDO) { const u = piezas[k].children[0].material.uniforms, [a, b] = col[SEGUNDO[k]]; u.uB.value.set(...rgb(a)); u.uBs.value.set(...rgb(b)); } }; segundo();
  const pinta = per.colores; per.colores = n => { Object.assign(col, n); pinta(pasa(n, COLOR)); segundo(); }; per.piezas = piezas; return per;
}
