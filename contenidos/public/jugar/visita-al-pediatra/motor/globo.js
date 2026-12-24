// Globo de historieta dibujado con codigo. La forma cambia con la emocion: tranquilo = parejo, susto = tembloroso, alegria = con picos.
const N = 220;
export function crearGlobo(caja) {
  const svg = caja.querySelector('svg'), tra = svg.querySelector('path'), p = caja.querySelector('p'); let punta = [0, 0], raiz = null, tipo = 'tranquilo', f = 0;
  const dibuja = () => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w) return; const a = w / 2 - 6, b = h / 2 - 6, cx = w / 2, cy = h / 2, px = punta[0], py = punta[1], ap = raiz === null ? Math.atan2((py - cy) / b, (px - cx) / a) : Math.acos(Math.min(.9, Math.max(-.9, (raiz - cx) / a))), q = []; let puso = false;
    for (let i = 0; i <= N; i++) {
      const t = ap + Math.PI + i / N * 6.28318, d = Math.abs(i / N * 6.28318 - Math.PI), e = .52, c = Math.cos(t), s = Math.sin(t); let x = a * Math.sign(c) * Math.abs(c) ** e, y = b * Math.sign(s) * Math.abs(s) ** e, k = 0;
      if (tipo === 'susto') k = Math.sin(i / N * 6.28318 * 21 + f) * 1.7; if (tipo === 'alegria') k = Math.abs(Math.sin(i / N * 6.28318 * 12)) * -5 + 3;
      const l = Math.hypot(x, y) || 1; x += x / l * k; y += y / l * k; const ancho = 11 / Math.hypot(a * Math.sin(ap), b * Math.cos(ap));
      if (d < ancho) { if (!puso) { q.push([px, py]); puso = true; } } else q.push([cx + x, cy + y]);
    }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); tra.setAttribute('d', 'M' + q.map(v => v.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z');
  };
  return {
    // muestra las palabras claras y las va entintando conforme se dicen
    di(texto, emocion) { tipo = emocion; p.replaceChildren(); let i = 0; for (const w of texto.split(' ')) { const s = document.createElement('span'); s.textContent = w; s.dataset.i = i; p.append(s, ' '); i += w.length + 1; } caja.dataset.tipo = emocion; caja.classList.add('ver'); dibuja(); },
    va(i) { for (const s of p.children) s.classList.toggle('ya', +s.dataset.i <= i); }, todo() { this.va(1e9); },
    // de: opcional, de qué parte de abajo del globo sale la punta (para rodear algo). Si no, sale derecho hacia allá
    apunta(x, y, de = null) { if (Math.hypot(x - punta[0], y - punta[1]) < 1.5 && de === raiz && tipo !== 'susto') return; raiz = de; punta = [x, y]; f += .35; dibuja(); },
    quita() { caja.classList.remove('ver'); }, get visto() { return caja.classList.contains('ver'); },
  };
}
