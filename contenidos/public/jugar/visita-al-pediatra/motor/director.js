// Director: lee un guion y lo va llevando. El guion es una lista de renglones; cada renglón es UNA cosa:
//   { quien, texto, cara?, toma?, haz?, pausa? } alguien habla. Avanza solo, o antes si tocan. Si hay audio para ese texto (voces/lista.json), se oye.
//   { espera, pista, toma? }                      se detiene hasta que toquen eso.
//   { haz, dura, toma? }                          algo pasa, sin texto.
//   { fin: 'repite' | 'sigue', letrero? }         se acabó: se puede repetir, o seguir con otra viñeta.
export function crearDirector({ guion, acciones = {}, di, calla, pista, toma, alTerminar }) {
  let i = -1, t = 0, dura = 0, dijo = 0, r = null, hablando = false; const d = {
    get renglon() { return r; }, get espera() { return r?.espera || null; }, get acabo() { return !!r?.fin; }, get libre() { return !!(r?.espera || r?.fin); },
    empieza() { i = -1; d.sigue(); },
    // antes de empezar: acomoda caras y toma del primer renglón, sin decir nada (para que la viñeta ya se vea bien mientras pasa la hoja)
    asoma() { acciones.limpia?.(); const p = guion[0]; if (p.toma) toma(p.toma); if (p.cara) for (const [q, c] of Object.entries(p.cara)) acciones.cara(q, c); },
    sigue() {
      r = guion[++i]; t = 0; hablando = false; pista(null); if (!r) return; if (r.toma) toma(r.toma); if (r.haz) acciones[r.haz](); if (r.cara) for (const [q, c] of Object.entries(r.cara)) acciones.cara(q, c);
      if (r.texto) { hablando = true; dijo = 0; di(r); dura = Infinity; } else { calla(); if (r.espera) pista(r); else if (r.fin) alTerminar(r.fin); else dura = r.dura || 1; }
    },
    // la boca terminó: se queda el tiempo de leerlo con calma (primer grado lee despacio)
    // con voz sigue más pronto, pero una frase dicha muy rápido se queda lo suficiente para leerla
    dicho(oido = false) { if (hablando) { hablando = false; t = 0; const suya = !Object.getOwnPropertyDescriptor(r, 'pausa')?.get; dura = oido && !(suya && r.pausa) ? Math.max(.75, Math.max(2.4, .9 + .3 * r.texto.split(' ').length) - dijo) : r.pausa ?? ( Math.max(1.3, r.texto.length * .055)); } },
    toco(que) { if (r?.espera && r.espera === que) { d.sigue(); return true; } return false; },
    adelanta() { if (r?.texto && !hablando) { d.sigue(); return true; } return false; },
    paso(dt) { if (hablando) dijo += dt; if (!r || r.espera || r.fin || hablando) return; t += dt; if (t >= dura) d.sigue(); },
  }; return d;
}
