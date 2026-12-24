// Qué se puede tocar. Cada cosa da puntos del mundo y un radio en metros; en pantalla nunca mide menos de lo que cubre un dedo de niño.
export function crearTocables(cuadro, minimo = 30) {
  const L = []; return {
    // ventaja menor que 1 = está encima de otra cosa y gana
    pon(id, puntos, radio, hace, ventaja = 1) { L.push({ id, puntos, radio, hace, ventaja }); },
    // el que quede más al centro del dedo gana; "primero" (lo que se está pidiendo) tiene ventaja
    en(x, y, primero) { let m = null, b = 1; for (const c of L) for (const p of c.puntos()) { const [a, o] = cuadro.px(p), r = Math.max(minimo, c.radio * cuadro.escala(p)) * (c.id === primero ? 1.5 : 1), d0 = Math.hypot(a - x, o - y) / r, d = d0 * (c.id === primero ? .5 : c.ventaja); if (d0 < 1 && d < b) { b = d; m = c; } } return m; },
    // null si eso todavía no está a la vista
    centro(id) { const c = L.find(c => c.id === id), p = c?.puntos()[0]; return p && { xy: cuadro.px(p), r: Math.max(minimo, c.radio * cuadro.escala(p)) }; },
  };
}
