// Pasa del archivo del papá (con nombres claros: camisa, jeans, doblez...) a los nombres que entiende el motor de la doctora.
// Así usa ese mismo motor SIN cambiarlo: se puede cargar junto con la doctora y el niño.
import * as THREE from 'three';
import { crearPersonaje } from '../motor/personaje.js';
const PIEZA = { camisa: 'bata', mangaL: 'mangaBataL', mangaR: 'mangaBataR', playera: 'filipina', jeans: 'pantalon', botones: 'broche', reloj: 'liga', caratula: 'aretes', lentes: 'cordones', barba: 'cola' };
const COLOR = { camisa: 'bata', playera: 'filipina', jeans: 'pantalon', botones: 'broche', reloj: 'liga', caratula: 'aretes', lentes: 'cordones' };
// lo que el motor trae fijo por tipo de pieza y aquí es distinto: tinta del contorno y segundo color
const TINTA = { camisa: '#123a34', mangaL: '#123a34', mangaR: '#123a34', playera: '#6d6a86', jeans: '#12183a', zapatoL: '#3a1a14', zapatoR: '#3a1a14', botones: '#2a4a44', reloj: '#2a1512', caratula: '#2a1512', lentes: '#141224' };
const SEGUNDO = { mangaL: 'doblez', mangaR: 'doblez', jeans: 'dobladillo' };
const VACIO = { vivo: ['#ffffff', '#cccccc'] };                                     // colores que pide el motor y el papá no usa
const pasa = (o, m) => Object.fromEntries(Object.entries(o).map(([k, v]) => [m[k] || k, v])), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export function crearPersona(datos, { ajustes, textura }) {
  const usa = datos.piezas;
  const per = crearPersonaje({ ...datos, piezas: pasa(usa, PIEZA) }, { textura, ajustes: { ...ajustes, colores: { ...VACIO, ...pasa(structuredClone(ajustes.colores), COLOR) }, piezas: pasa(ajustes.piezas, PIEZA) } });
  const col = structuredClone(ajustes.colores), piezas = {}, tintas = { ...TINTA, ...ajustes.tintas };
  for (const k in usa) { piezas[k] = per.piezas[PIEZA[k] || k]; piezas[k].name = k; if (tintas[k]) piezas[k].children[1].material.uniforms.uT.value = new THREE.Vector3(...rgb(tintas[k])); }
  const segundo = () => { for (const k in SEGUNDO) { const u = piezas[k].children[0].material.uniforms, [a, b] = col[SEGUNDO[k]]; u.uB.value.set(...rgb(a)); u.uBs.value.set(...rgb(b)); } }; segundo();
  const pinta = per.colores; per.colores = n => { Object.assign(col, n); pinta(pasa(n, COLOR)); segundo(); }; per.piezas = piezas; return per;
}
