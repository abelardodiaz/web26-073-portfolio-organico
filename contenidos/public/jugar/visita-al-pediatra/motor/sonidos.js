// Efectos hechos con código (sin archivos). Nada suena antes del primer toque, y todo se entiende también en silencio.
//   sonidos.toca('latido')   nombres: latido, toc, ding, tin, hoja, pop, bien, abre, peluche
export function crearSonidos() {
  let a = null, sale = null, ruido = null, si = true; const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  const env = (t, sube, dura, v) => { const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + sube); g.gain.exponentialRampToValueAtTime(.0001, t + dura); g.connect(sale); return g; };
  const tono = (f0, f1, t, dura, v, tipo = 'sine', sube = .008) => { const o = a.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dura * .8); o.connect(env(t, sube, dura, v)); o.start(t); o.stop(t + dura + .03); };
  const aire = (f0, f1, t, dura, v, Q = 1, tipo = 'bandpass', sube = .02) => { const s = a.createBufferSource(), f = a.createBiquadFilter(); s.buffer = ruido; s.loop = true; f.type = tipo; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dura); s.connect(f); f.connect(env(t, sube, dura, v)); s.start(t, Math.random()); s.stop(t + dura + .03); };
  const HACE = {
    latido(t) { tono(98, 46, t, .19, .55); tono(150, 70, t, .06, .12, 'triangle'); tono(82, 42, t + .21, .16, .34); },          // "lub-dub", con un poco de cuerpo para la bocina del celular
    toc(t) { tono(210, 120, t, .1, .5, 'triangle', .002); aire(900, 300, t, .05, .3, .8, 'lowpass', .002); },
    ding(t) { tono(1319, 1319, t, .9, .16, 'sine', .004); tono(3640, 3640, t, .3, .035, 'sine', .002); },
    tin(t) { for (const d of [0, .11]) tono(2093, 2093, t + d, .35, .1, 'sine', .002); },
    abre(t) { aire(300, 900, t, .5, .08, 3, 'bandpass', .15); tono(190, 240, t + .05, .4, .05, 'triangle', .1); tono(140, 90, t + .5, .12, .25, 'triangle', .003); },
    hoja(t) { aire(900, 4200, t, .34, .22, .7, 'bandpass', .12); aire(3000, 700, t + .3, .22, .16, .8, 'bandpass', .03); },
    pop(t) { tono(420, 880, t, .1, .22, 'sine', .004); },
    bien(t) { [523, 659, 784].forEach((f, i) => tono(f, f, t + i * .09, .32, .14, 'triangle', .006)); },
    peluche(t) { tono(620, 900, t, .1, .14, 'triangle', .01); tono(900, 640, t + .1, .13, .14, 'triangle', .01); },
  };
  const leidos = {};
  return {
    // audios grabados (las voces): lee los deja listos y pon los toca. va() = en qué segundo va
    async lee(nombre, trae) { return leidos[nombre] ||= await a.decodeAudioData((await trae()).slice(0)); },
    pon(b, alTerminar) { const s = a.createBufferSource(), t0 = a.currentTime; s.buffer = b; s.connect(sale); s.onended = alTerminar; s.start(); return { va: () => a.currentTime - t0, para() { s.onended = null; try { s.stop(); } catch { } } }; },
    // se llama en cada toque: los navegadores solo dejan sonar después de que alguien toca
    despierta() { if (!AC) return; if (!a) { a = new AC(); sale = a.createGain(); sale.gain.value = si ? .8 : 0; const c = a.createDynamicsCompressor(); sale.connect(c); c.connect(a.destination); ruido = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (a.state === 'suspended') a.resume().catch(() => { }); },
    pausa(v) { if (a) (v ? a.suspend() : a.resume())?.catch?.(() => { }); },
    toca(n) { if (!si || a?.state !== 'running') return; HACE[n]?.(a.currentTime + .01); },
    prende(v) { si = v; if (sale) sale.gain.setTargetAtTime(v ? .8 : 0, a.currentTime, .02); }, get prendido() { return si; }, get listo() { return a?.state === 'running'; },
  };
}
