// La página: lleva el capítulo. Arma una viñeta, une su guion con la escena, atiende el dedo y pasa a la siguiente. La historia está en vinetas/.
import * as THREE from 'three';
import { crearCuadro } from './motor/cuadro.js';
import { crearDirector } from './motor/director.js';
import { crearTocables } from './motor/tocar.js';
import { crearGlobo } from './motor/globo.js';
import { crearLibro } from './motor/libro.js';
import { crearReparto } from './motor/reparto.js';
import { crearSonidos } from './motor/sonidos.js';
import { crearVoz } from './motor/voz.js';
import { CAPITULO } from './capitulo.js';
import * as FICHAS from './personajes/todos.js';
const $ = i => document.getElementById(i), lienzo = $('lienzo'), panel = lienzo.parentElement, barra = $('barra').firstElementChild, falla = m => { $('aviso').hidden = false; $('aviso').textContent = m; };
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, respiro = () => new Promise(r => setTimeout(r, 30)), pausa = ms => new Promise(r => setTimeout(r, ms));
let V = CAPITULO[0], E = null, director = null, T = null, num = 0, visto = 0, cambiando = true, vivo = false;   // E = la escena armada; V = lo que dice la viñeta
let oido = false, portada = false, abre = false, reloj = 0, desde = 0, habla = null, suelto = null, pide = null, toma = 'todos', turnos = {}, pums = 0, estado = globalThis.JUGUETE ? { juguete: globalThis.JUGUETE } : {}, q = Math.min(devicePixelRatio || 1, 2);
const cuadro = crearCuadro({ canvas: lienzo }), globo = crearGlobo($('globo')), libro = crearLibro($('hoja'), { quieto }), reparto = crearReparto(FICHAS, { quieto, avance: () => { barra.style.width = 4 + 92 * reparto.avance(V.personajes) + '%'; } }); cuadro.quieto = quieto;
const sonidos = crearSonidos(), voz = crearVoz(sonidos);
const bajito = () => panel.clientHeight < 420 && panel.clientWidth > panel.clientHeight;
const encuadra = corte => { const t = !portada && !abre || bajito() || !V.TOMAS.portada ? V.TOMAS[toma] : V.TOMAS.portada; cuadro.toma(bajito() ? { ...t, ...t.acostado, ...(panel.clientWidth < panel.clientHeight * 1.55 && t.chico) } : t, corte); }, tam = () => { const w = panel.clientWidth, h = panel.clientHeight; if (!w || !h) return; panel.classList.toggle('bajito', h < 420 && w > h); cuadro.sup = h < 420 ? Math.max(10, h * (V.techo ?? .2)) : Math.min(128, h * .19); cuadro.inf = h < 420 ? 0 : 6; cuadro.tam(w, h, q); if (E) encuadra(); if (vivo && cambiando) cuadro.dibuja(); };

// ---- globos y boca
const NOMBRE = { nino: 'El niño', doctora: 'La doctora', mama: 'Mamá', papa: 'Papá', puerta: 'Una voz detrás de la puerta' };
function di(r) {
  voz.calla(); habla?.boca.calla(); habla = E.actores[r.quien]; mitad = 0; puesto = { t0: reloj }; const ex = habla.expresion; globo.di(r.texto, /alegria|frio|juega/.test(ex) ? 'alegria' : ex === 'susto' ? 'susto' : 'tranquilo'); globo.va(-1); const labios = habla.boca, sigue = { letra: i => globo.va(i) }, silencio = () => labios.di(r.texto, { ...sigue, velocidad: .82 }); oido = false;
  if (conVoz && sonidos.prendido && sonidos.listo && voz.hay(r)) { oido = true; labios.di(r.texto, { ...sigue, velocidad: .001, espera: true }); voz.di(r, (dura, conTiempos) => { const largo = labios.di(r.texto, { velocidad: 1, espera: true }); labios.di(r.texto, { ...sigue, velocidad: conTiempos ? 1 : largo / dura, espera: true }); return labios; }).then(ok => { if (!ok && habla?.boca === labios) { oido = false; silencio(); } }); } else silencio();
  E.alHablar?.(r); lienzo.setAttribute('aria-label', NOMBRE[r.quien] + ' dice: ' + r.texto); boton();
}
function calla() { voz.calla(); habla?.boca.calla(); habla = null; globo.quita(); E.alHablar?.(null); }
// ---- lo que se pide tocar, y el botón grande
const guia = ver => { for (const i of ["aro", "dedo"]) $(i).toggleAttribute("hidden", !ver); };   // el dedo es un SVG: no tiene .hidden
const nuevo = () => { desde = reloj; }, fresco = (ms = 650) => reloj - desde < ms;   // un doble toque no contesta lo que apenas se acaba de pedir
const muestra = r => { if (r?.espera && r.espera !== pide) nuevo(); pide = r?.espera || null; guia(pide); boton(); };
function boton() { const b = $('pide'), e = director?.renglon, x = portada ? 'Empezar' : suelto || cambiando || !e ? 'Sigue' : e.espera ? e.pista : e.fin === 'repite' ? 'Otra vez' : e.fin ? 'Pasa la hoja' : 'Sigue'; if (b.textContent !== x) b.textContent = x; b.classList.toggle('pide', portada || !suelto && !cambiando && !!(e?.espera || e?.fin)); }
function puntos(k = num) { CAPITULO.forEach((v, i) => { const b = $('numeros').children[i]; b.classList.toggle('vista', i <= visto); if (i === num) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.disabled = i > Math.max(visto, k); }); }
// ---- contestan si los tocas mientras se espera
const contesta = n => {
  const L = V.TOQUES[director.acabo ? 'despues' : 'antes']?.[n]; if (!L) return false; const k = turnos[n] = (turnos[n] ?? -1) + 1, r = L[k % L.length], A = E.actores, antes = suelto?.quien === n ? suelto.antes : A[n].expresion; if (suelto && suelto.quien !== n) A[suelto.quien].siente(suelto.antes);
  suelto = { quien: n, antes, t: 0, dura: Math.max(1.4, r.texto.length * .055) }; if (pide) guia(false); if (r.cara) A[n].siente(r.cara); di({ quien: n, texto: r.texto }); return true;
};
const suelta = () => { E.actores[suelto.quien].siente(suelto.antes); suelto = null; calla(); if (pide) guia(true); boton(); };
const avanza = () => {
  if (portada) return arranca?.();
  if (cambiando || !director) return; if (suelto) return suelta(); const e = director.renglon; if ((e?.espera || e?.fin) && fresco()) return; if (e?.espera) return director.toco(e.espera); if (e?.fin) return va(e.fin === 'repite' ? 0 : num + 1);
  if (e?.texto) { if (habla?.boca.activo) { voz.calla(); habla.boca.calla(); globo.todo(); director.dicho(); } else director.adelanta(); }
};

let arranca = null;
// ---- pasar de una viñeta a otra
async function va(k) {
  if (cambiando && E) return; k = Math.min(CAPITULO.length - 1, Math.max(0, k)); const sentido = E ? Math.sign(k - num) : 0; cambiando = true;
  const antes = E; let limpia = null;
  if (antes) { voz.calla(); habla?.boca.calla(); habla = suelto = null; globo.quita(); cuadro.dibuja(); libro.tapa(lienzo); }
  guia(false); pide = null; $('pums').replaceChildren(); $('cartucho').classList.remove('ver'); director = T = null; vivo = false; boton();
  try {
    const nueva = CAPITULO[k]; await respiro(); V = nueva; if (!k) estado = {}; num = k; puntos(); const tarda = setTimeout(() => cargando(true), antes ? 350 : 0);
    const P = await reparto.trae(nueva.personajes); limpia = antes ? cuadro.vacia() : null; await respiro();
    for (const p of Object.values(P)) p.per.grupo.visible = true;
    cuadro.luz(nueva.LUZ_CUARTO); E = nueva.armar({ cuadro, quieto, estado, ...P }); turnos = {}; toma = Object.keys(nueva.TOMAS)[0]; abre = !antes && !k; cuadro.olvidaToma(); encuadra(true); tam(); alista(); director.asoma(); encuadra(true);
    await respiro(); for (let i = 0; i < 60; i++) { E.paso(1 / 40); if (i % 12 === 11) await respiro(); }   // que las posturas ya estén asentadas
    cuadro.paso(.001); await cuadro.prepara(); limpia?.(); cuadro.dibuja(); E.listo?.(); for (const c of Object.values(E.cosas || {})) c.repinta?.(); cuadro.dibuja(); vivo = true; clearTimeout(tarda); cargando(false); visto = Math.max(visto, k); puntos();
    const letrero = $('cartucho'); letrero.textContent = nueva.cartucho || ''; if (nueva.cartucho) letrero.classList.add('ver');
    voz.alista([...nueva.GUION, ...Object.values(nueva.TOQUES).flatMap(t => Object.entries(t).flatMap(([quien, L]) => L.map(r => ({ quien, ...r })))), ...(nueva.otras || [])]);
    if (!antes && !k) { portada = true; $('portada').classList.add('ver'); letrero.classList.remove('ver'); boton(); await new Promise(r => arranca = r); portada = abre = false; arranca = null; encuadra(); $('portada').classList.remove('ver'); letrero.classList.add('ver'); sonidos.toca('hoja'); boton(); }   // la portada: ese primer toque también deja que suene
    if (antes) { sonidos.toca('hoja'); await libro.pasa(sentido); } await pausa(nueva.cartucho ? 1100 : 0); letrero.classList.remove('ver'); cambiando = false; director.empieza(); boton();
    const sig = CAPITULO[k + 1]; if (sig) reparto.pide(sig.personajes).catch(() => { });   // la que sigue se va bajando mientras juegan esta
  } catch (er) { console.error(er); cambiando = false; falla('No se pudo cargar esta viñeta. Revisa tu conexión y recarga la página.'); }
}
const cargando = si => { const c = $('carga'); if (si) c.hidden = false; c.classList.toggle('fuera', !si); };
// letras de sonido, como en las historietas, centradas en un punto y sin salirse de la viñeta
const SUENA = { '¡toc!': 'toc', '¡ding!': 'ding', '¡tin!': 'tin', '¡7!': 'pop' };
function letras(texto, x, y) { const s = document.createElement('span'); s.className = 'pum'; s.textContent = texto; $('pums').append(s); const w = (s.offsetWidth || texto.length * 15) / 2 + 8; s.style.left = Math.min(cuadro.ancho - w, Math.max(w, x)) + 'px'; s.style.top = Math.max(20, y) + 'px'; setTimeout(() => s.remove(), 760); }
// une la escena nueva con el guion y con lo que se toca
function alista() {
  T = crearTocables(cuadro); director = crearDirector({ guion: V.GUION, acciones: E.acciones, di, calla, pista: muestra, toma: t => { toma = t; encuadra(); }, alTerminar: () => { nuevo(); const x = director.renglon.letrero; if (x) { $('cartucho').textContent = x; $('cartucho').classList.add('ver'); } boton(); } });
  // "para": un objeto contesta por otro nombre (los tres juguetes valen por 'juguete')
  for (const o of E.tocables || []) T.pon(o.id, o.puntos, o.radio, () => { const es = director.espera, pedido = es && (o.para || o.id) === es; if (pedido && fresco(300)) return true; if (!pedido && !o.hace) return false; const si = o.hace?.(); if (pedido) { suelto = null; return director.toco(es); } return si !== false; }, o.ventaja);
  for (const [n, a] of Object.entries(E.actores)) if (a.per) T.pon(n, () => !a.per.grupo.visible ? [] : ['head', 'chest', 'hips', 'shinL', ...(n === 'nino' ? ['shinR'] : [])].map(b => a.per.huesos[b].localToWorld(new THREE.Vector3(0, b === 'head' ? .13 : 0, 0))), n === 'nino' ? .15 : .19, () => director.espera === n ? fresco(300) || director.toco(n) : director.libre && contesta(n));
  if (E.eventos) { E.eventos.suena = n => sonidos.toca(n); E.eventos.pop = p => { sonidos.toca('pop'); const [x, y] = cuadro.px(p); chispa(x, y); };
    E.eventos.letras = (x, p) => { const n = SUENA[x]; if (n) sonidos.toca(n); letras(x, ...cuadro.px(p)); };
    E.eventos.latido = p => { sonidos.toca('latido'); const [x, y] = cuadro.px(p), k = cuadro.escala(p) * .125, alto = pums++ % 2; letras('¡pum!', x + k * (alto ? .62 : .5) + 32, y + k * (alto ? -.75 : .55) + 5); }; }
}
// ---- el dedo
const chispa = (x, y) => { const s = $('chispa'); s.style.left = x + 'px'; s.style.top = y + 'px'; s.classList.remove('ya'); void s.getBoundingClientRect(); s.classList.add('ya'); };
lienzo.addEventListener('pointerdown', v => { if (portada) return arranca?.(); if (cambiando || !T) return; const b = lienzo.getBoundingClientRect(), x = v.clientX - b.left, y = v.clientY - b.top, m = T.en(x, y, suelto ? null : pide); if (!(m && m.hace())) { if (director.renglon?.texto || suelto) avanza(); } });
lienzo.addEventListener('webglcontextlost', v => { v.preventDefault(); falla('Se detuvo porque el teléfono necesitó memoria. Recarga la página.'); });
addEventListener('pointerdown', () => sonidos.despierta(), true); addEventListener('click', () => sonidos.despierta(), true);
// con un dedo ya puesto en la pantalla (el pulgar que detiene el celular), el navegador no le manda "click" al segundo: se le manda aquí al levantarlo. Si de todos modos llega el suyo, no cuenta doble
let segundo = null; addEventListener('pointerup', v => { if (v.isPrimary || v.pointerType !== 'touch') return; const b = v.target.closest?.('button'); if (!b || document.elementFromPoint(v.clientX, v.clientY)?.closest('button') !== b) return; segundo = null; b.click(); segundo = { b, t: v.timeStamp }; });
addEventListener('click', v => { if (segundo && v.isTrusted && v.timeStamp - segundo.t < 400 && segundo.b.contains(v.target)) { segundo = null; v.stopPropagation(); v.preventDefault(); } }, true);
// al salir de la pestaña todo se queda en pausa, también la voz, y al volver sigue donde iba
globalThis.document.addEventListener?.('visibilitychange', () => sonidos.pausa(document.hidden));
// dos botones: todo el sonido, y solo las voces. Al quitarlas, el globo y la boca siguen al ritmo de lectura. Se acuerda de lo que escogieron
let conVoz = true, guarda = null; const recuerda = (k, v) => { try { guarda?.setItem(k, v ? 'si' : 'no'); } catch { } }, enmudece = () => { if (!voz.sonando) return; voz.calla(); oido = false; const r = director?.renglon, l = habla?.boca; if (l && r?.texto && !suelto) l.di(r.texto, { velocidad: .82, letra: i => globo.va(i) }); else l?.calla(); };
const pintaBotones = () => { for (const [id, si, que] of [['sonido', sonidos.prendido, 'el sonido'], ['voces', conVoz, 'las voces']]) { $(id).setAttribute('aria-pressed', String(si)); $(id).setAttribute('aria-label', (si ? 'Quitar ' : 'Poner ') + que); } };
try { guarda = localStorage; if (guarda.getItem('sonido') === 'no') sonidos.prende(false); conVoz = guarda.getItem('voces') !== 'no'; } catch { } pintaBotones();
$('sonido').onclick = () => { sonidos.prende(!sonidos.prendido); recuerda('sonido', sonidos.prendido); if (sonidos.prendido) sonidos.toca('pop'); else enmudece(); pintaBotones(); };
$('voces').onclick = () => { conVoz = !conVoz; recuerda('voces', conVoz); sonidos.toca('pop'); if (!conVoz) enmudece(); pintaBotones(); };
$('pide').onclick = avanza;
$('numeros').append(...CAPITULO.map((v, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.setAttribute('aria-label', 'Viñeta ' + (i + 1) + (v.cartucho ? ': ' + v.cartucho : '')); b.onclick = () => { if (!cambiando && i <= visto) va(i); }; return b; }));

// ---- cada cuadro
const avanzaTiempo = dt => {
  if (!cambiando) { director.paso(dt); if (!vivo) return; if (habla && !habla.boca.activo && !suelto) { globo.todo(); director.dicho(oido); } if (suelto && !habla?.boca.activo) { suelto.t += dt; if (suelto.t > suelto.dura) suelta(); } }
  voz.paso(); cuadro.paso(dt); E.paso(dt);
};
// el globo va arriba de quien habla. Si taparía la cara de otro, primero se recorre de lado y, si no basta, sube
// cuánto taparía un globo puesto ahí las caras de los demás (0 = nada)
function tapa(i, t, w, h, propia = false) { let m = 0; for (const a of Object.values(E.actores)) { if (a === habla && !propia || !a.per?.grupo.visible) continue; const c = a.punto(a.ficha.puntos.boca), [X, y] = cuadro.px(c), r = cuadro.escala(c) * .15, Y = y - r * .5; m = Math.max(m, r - Math.hypot(X - Math.min(i + w, Math.max(i, X)), Y - Math.min(t + h, Math.max(t, Y)))); }
  const c = cuida(); if (c) m = Math.max(m, Math.min(i + w - c[0], c[1] - i, t + h - c[2], c[3] - t)); return m; }
// algo del cuarto que se tiene que ver mientras hablan (el número del turno): orillas izquierda, derecha, arriba y abajo
function cuida() { const c = E.cuida?.(panel.classList.contains('bajito'), habla); if (!c) return null; const [x, y] = cuadro.px(c.p), k = cuadro.escala(c.p); return [x - c.w * k / 2, x + c.w * k / 2, y - c.h * k / 2, y + c.h * k / 2]; }
// de qué lado del cuadro está quien habla. Se decide al empezar cada frase y solo cambia si pasa claramente la mitad: con el vaivén de la cabeza el globo brincaba
let mitad = 0; const ladoDe = (x, W) => { if (!mitad || Math.abs(x - W / 2) > W * .06) mitad = x > W / 2 ? 1 : -1; return mitad; };
// y el lugar que ya tomó en esta frase se respeta mientras no tape claramente más que otro: moverse a media lectura estorba más que rozar una cara. Pasados .7 s, cuando ya llegó la cámara, no se cambia
let puesto = {}; const sirve = (k, otro, roza) => reloj - puesto.t0 > 700 || k < roza || k < otro + 4;   // k y otro: cuánto tapan; roza: hasta dónde apenas se nota
function acomoda(x, y, w, h, W) {
  const entra = i => Math.min(W - w - 10, Math.max(10, i)), t = Math.max(12, y - h - 30), c = cuida(), der = habla.ficha.globo === 'derecha', cerca = entra(x - w * (ladoDe(x, W) < 0 ? .42 : .58));
  const lugares = [[cerca, t], [der ? entra(x - 40) : cerca, t]]; for (const j of [entra(x - w + 40), entra(x - 40), ...(c ? [entra(Math.min(x, c[0]) - w - 2), entra(Math.max(x, c[1]) + 2)] : [])]) for (const s of [t, Math.max(12, t - 40), 12]) lugares.push([j, s]);
  const k = lugares.map(([i, s]) => tapa(i, s, w, h)); let n = k[0] < 9 ? 0 : 1; if (k[n] >= 9) { let b = k[1]; for (let q = 2; q < k.length; q++) { const v = k[q] + (t - lugares[q][1]) * .02; if (v < b - .5) { b = v; n = q; } } }
  const a = puesto.arriba; if (a !== undefined && a < k.length && sirve(k[a], k[n], 12)) n = a; puesto.arriba = n; return lugares[n];
}
function marco() {
  cuadro.dibuja();
  if (globo.visto && habla) {
    const b = $('globo'), W = cuadro.ancho, w = b.offsetWidth, h = b.offsetHeight, p = habla.ficha.puntos, nadie = habla.per && !habla.per.grupo.visible;
    if (nadie) { const izq = W - w - 24, alto = a => cuadro.px(a.punto(a.ficha.puntos.sobreCabeza)), techo = Math.min(...Object.values(E.actores).filter(a => a.per?.grupo.visible).map(alto).filter(([x]) => x > izq).map(([, y]) => y - h - 12)), top = Math.max(12, Math.min(techo, cuadro.px(habla.punto(p.boca))[1] - h * .6)); b.style.left = izq + 'px'; b.style.top = top + 'px'; globo.apunta(w + 22, h * .62); }   // habla alguien que está fuera del cuadro: la punta sale por la orilla
    else if (panel.classList.contains('bajito')) { // acostado: el globo va al lado de la cabeza, no encima. Si de su lado no cabe sin tapar caras y del otro sí, se pasa al otro
      const c = habla.punto(p.boca), [x, y] = cuadro.px(c), s0 = habla.lado ?? ladoDe(x, W), r = cuadro.escala(c) * .19, alto = s => Math.max(8, y - h * (Math.abs(s) > 1 ? .3 : .75)), arriba = acomoda(...cuadro.px(habla.punto(p.sobreCabeza)), w, h, W);
      const va = s => s > 0 ? Math.min(W - w - 8, x + r + 22) : Math.max(8, x - r - 22 - w), k = s => tapa(...s ? [va(s), alto(s)] : arriba, w, h, true), pasa = (s, m) => s > 0 ? va(s) > x + r * m : va(s) + w < x - r * m, cabe = s => pasa(s, 1) && k(s) < 1;
      let s = cabe(s0) ? s0 : cabe(-s0) ? -s0 : cabe(s0 * 2) ? s0 * 2 : k(s0) < 1 || k(s0) <= k(0) + (pasa(s0, .55) ? 14 : 0) ? s0 : 0; if (puesto.lado !== undefined && sirve(k(puesto.lado), k(s), 6)) s = puesto.lado; puesto.lado = s;   // 1 o -1: a un lado; 2 o -2: a un lado, más abajo; 0: arriba
      const junto = !!s, [izq, top] = junto ? [va(s), alto(s)] : arriba; b.style.left = izq + 'px'; b.style.top = top + 'px'; junto ? globo.apunta(s > 0 ? -20 : w + 20, Math.min(h - 14, y - top)) : x - izq > w + 6 ? globo.apunta(Math.min(w + 70, x - izq - 8), h + 16) : globo.apunta(Math.max(-6, x - izq), h + 14);
    } else { const [x, y] = cuadro.px(habla.punto(p.sobreCabeza)), [izq, top] = acomoda(x, y, w, h, W); b.style.left = izq + 'px'; b.style.top = top + 'px'; const c = cuida(), lejos = c && top < c[2];   // si el globo brincó arriba de lo que cuida, se recorre hacia quien habla y la punta baja por un lado hasta su cabeza
      if (lejos) b.style.left = W - w - 10 + 'px'; lejos ? globo.apunta(Math.max(x + 6, c[1] + 2) - (W - w - 10), y - top - 4, w - 34) : globo.apunta(Math.min(w - 30, Math.max(30, x - izq)), Math.min(h + 44, Math.max(h + 12, y - top - 2))); }
  }
  if (pide && !suelto) { const d = T.centro(pide); guia(d); if (d) { const { xy: [x, y], r } = d, a = $('aro').style, k = r * 2; a.width = a.height = k + 'px'; a.left = x - r + 'px'; a.top = y - r + 'px'; $('dedo').style.left = x - 6 + 'px'; $('dedo').style.top = y + 4 + 'px'; } }   // si lo que se pide todavía no aparece, la manita espera
}
// 60 cuadros por segundo en lo movido, 30 cuando solo respiran: así no calienta el teléfono
let deuda = 0, antes = 0, lento = 0; const cuadroSig = ms => {
  requestAnimationFrame(cuadroSig); const real = ms - antes; antes = ms; reloj += Math.min(100, real) || 0; if (!vivo) { deuda = 0; return; } deuda += Math.min(.1, real / 1000 || 0); const calma = director.libre && !suelto && !E.movido; if (deuda < (calma ? .03 : .0155)) return;
  const dt = Math.min(deuda, .06); deuda = 0; avanzaTiempo(dt); if (!vivo) return; marco();
  if (real > 30 && real < 200 && !cambiando) { if (++lento > 24) { lento = 0; if (q > 1) { q = Math.max(1, q * .8); tam(); } else cuadro.ahorra = true; } } else lento = Math.max(0, lento - 1); // teléfono lento: menos detalle, y luego sombras cada dos cuadros
};
(async () => { try { await Promise.race([document.fonts?.load?.('800 24px "Baloo 2"'), pausa(1500)]).catch(() => { }); tam(); new ResizeObserver(tam).observe(panel); const n = CAPITULO.findIndex(v => '#' + v.id === location.hash); requestAnimationFrame(cuadroSig); const va1 = va(Math.max(0, n)); while (!vivo) await respiro(); window.lista = true; await va1; } catch (er) { console.error(er); falla('No se pudo abrir la historieta. Recarga la página.'); } })();
