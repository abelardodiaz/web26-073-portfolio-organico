// Voces. voces/lista.json dice qué renglones tienen audio: [{ id, quien, texto, archivo, tiempos? }]
//   archivo: 'voces/<id>.mp3'.  tiempos (opcional): en qué segundo empieza cada letra del texto, [0, .05, .11, ...]
// Se busca por quien habla y por su texto exacto: si alguien cambia un texto, ese renglón se queda en silencio en vez de decir otra cosa.
// Sin tiempos, la boca y las palabras del globo se reparten en lo que dura el audio. Sin audio, todo funciona igual, en silencio.
const PACIENCIA = 700;   // si el audio no llega en este tiempo (ms), el renglón sigue en silencio; para la próxima ya estará
export function crearVoz(sonidos) {
  const L = {}, bajado = {}, clave = r => r.quien + '|' + r.texto; let suena = null, yo = 0;
  const lista = fetch('voces/lista.json').then(r => r.ok ? r.json() : []).then(a => { for (const x of a) L[clave(x)] = x; }).catch(() => { });
  const baja = x => bajado[x.archivo] ||= fetch(x.archivo).then(r => { if (!r.ok) throw Error(x.archivo); return r.arrayBuffer(); });
  const v = {
    // baja antes los audios de una viñeta
    async alista(renglones) { await lista; for (const r of renglones) { const x = r.texto && L[clave(r)]; if (x) baja(x).catch(() => { delete bajado[x.archivo]; }); } },
    hay: r => !!L[clave(r)],
    // dice el renglón moviendo esos labios; regresa false si no se pudo. alEmpezar(dura) avisa cuando ya suena
    async di(r, alEmpezar) { v.calla(); const x = L[clave(r)], mio = ++yo; if (!x) return false; try { const b = await Promise.race([sonidos.lee(x.archivo, () => baja(x)), new Promise((_, no) => setTimeout(no, PACIENCIA))]); if (mio !== yo) return true; suena = sonidos.pon(b, () => { if (mio === yo) { const l = suena?.labios; v.calla(); l?.calla(); } }); suena.tiempos = x.tiempos; suena.labios = alEmpezar(b.duration, !!x.tiempos); return true; } catch { return mio !== yo; } },
    paso() { const t = suena?.tiempos; if (!t) return; const s = suena.va(); let i = 0; while (i < t.length - 1 && t[i + 1] <= s) i++; suena.labios.oye(i); },
    calla() { yo++; const s = suena; suena = null; s?.para(); }, get sonando() { return !!suena; },
  }; return v;
}
