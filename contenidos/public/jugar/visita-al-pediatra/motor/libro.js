// Pasar la hoja: la viñeta que se va se queda como foto encima, abajo se arma la nueva, y luego la hoja da la vuelta.
//   const libro = crearLibro(lienzoFoto, { quieto });   libro.tapa(lienzo3D);   ...armar la nueva...   await libro.pasa(1);
export function crearLibro(hoja, { quieto = false } = {}) {
  const espera = ms => new Promise(r => setTimeout(r, ms));
  return {
    // hay que llamarla justo después de dibujar: el lienzo 3D se borra al siguiente cuadro
    tapa(lienzo) { hoja.width = lienzo.width; hoja.height = lienzo.height; hoja.getContext('2d').drawImage(lienzo, 0, 0); hoja.className = 'hoja'; hoja.hidden = false; },
    // sentido 1 = adelante (la hoja se va por la izquierda), -1 = regresa (por la derecha), 0 = repite la misma (se desvanece)
    async pasa(sentido = 1) { void hoja.offsetWidth; const n = quieto || !sentido ? 'suave' : sentido > 0 ? 'adelante' : 'atras'; hoja.classList.add(n); await espera(n === 'suave' ? 320 : 700); hoja.hidden = true; hoja.width = hoja.height = 1; },
    get tapado() { return !hoja.hidden; },
  };
}
