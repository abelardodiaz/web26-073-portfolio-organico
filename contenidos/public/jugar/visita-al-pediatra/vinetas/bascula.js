// VIÑETA "Mira cuánto creciste": la doctora lo pesa y lo mide. Todo lo que se lee, en qué orden pasa y cómo se ve.
// Datos de salud revisados: para medir y pesar se quitan los zapatos; pies planos y juntos en el centro, brazos a los lados, quietos y viendo al frente; la regla baja hasta tocar
// la cabeza (CDC, "Measuring Children's Height and Weight"). El peso sirve, entre otras cosas, para calcular cuánta medicina dar (AboutKidsHealth, SickKids, "How to accurately measure your child's height and weight at home").
// "Kids grow at their own pace" (Nemours KidsHealth, "Growth Charts"). A esta edad crecen unos 6 a 7 cm por año (Nemours KidsHealth, "Growth and Your 6- to 12-Year-Old"): por eso las estrellas están en 110 y 116.
// El peso es un tema delicado: nadie dice el número, no se califica y no se compara con otros niños; solo con él mismo hace un año. Lenguaje neutral (Children's Hospital of Philadelphia, "Tips for Discussing Weight").
import { conTiempo } from './lectura.js';
// acostado y chico: lo que cambia con el celular de lado, y de lado y corto, para que los globos no tapen caras
const X = -1.25;   // dónde está la báscula en el cuarto (la camilla queda a la derecha)
export const LUZ_CUARTO = { centroLuz: [X + .22, .85, .05], radioLuz: 1.12 };
export const TOMAS = {
  todos: { mira: [X + .13, .86, -.2], alto: 1.74, ancho: 1.24, gira: 3, sube: 4, chico: { mira: [X + .30, .86, -.2] } },
  pies: { mira: [X - .02, .25, -.05], alto: .74, ancho: .60, gira: 5, sube: 10 },
  dedito: { mira: [X + .02, .2, -.1], alto: .5, ancho: .42, gira: 4, sube: 12 },
  tablero: { mira: [X + .04, 1.23, -.3], alto: .72, ancho: .66, gira: 2, sube: 2 },
  tope: { mira: [X + .13, 1.22, -.25], alto: .84, ancho: .96, gira: 5, sube: 3, acostado: { mira: [X + .38, 1.2, -.25] }, chico: { mira: [X + .45, 1.16, -.25], alto: 1.02 } },
  estrella: { mira: [X - .09, 1.05, -.35], alto: .74, ancho: .70, gira: -2, sube: 2 },
  medida: { mira: [X + .08, 1.08, -.3], alto: 1.0, ancho: 1.08, gira: 0, sube: 2, acostado: { mira: [X + .30, 1.12, -.3], alto: .9 }, chico: { mira: [X + .42, 1.12, -.3], alto: 1.02 } },
  mama: { mira: [X + .13, .86, -.2], alto: 1.74, ancho: 1.24, gira: 3, sube: 4, acostado: { mira: [X - .35, .86, -.2] }, chico: { mira: [X - .78, .86, -.2] } },
  portada: { mira: [X + .13, 1.05, -.2], alto: 2.2, ancho: 1.24, gira: 3, sube: 4 },
};
export const GUION = conTiempo([
  { quien: 'doctora', texto: '¡Hola! Vamos a ver cuánto creciste.', haz: 'saluda', cara: { doctora: 'amable', nino: 'nervios' }, toma: 'todos' },
  { quien: 'nino', texto: '¿Es un robot?', haz: 'arriba', cara: { nino: 'asombro' } },
  { quien: 'doctora', texto: '¡Casi! Es una báscula. Primero, ¡fuera tenis!', haz: 'explica', cara: { doctora: 'amable', nino: 'curioso' } },
  { espera: 'tenis', pista: 'Toca sus tenis', toma: 'pies' },
  { haz: 'quita', dura: 1.5 },
  { quien: 'nino', texto: '¡Uy! Se me asoma un dedito.', haz: 'dedito', cara: { nino: 'risa' }, toma: 'dedito' },
  { quien: 'doctora', texto: '¡Hola, dedito! Ahora, como estatua.', haz: 'estatua', cara: { doctora: 'contenta' }, toma: 'todos' },
  { espera: 'roja', pista: 'Corre la pesa roja', toma: 'tablero', cara: { nino: 'estatua', doctora: 'atenta' } },
  { haz: 'roja', dura: 1 },
  { espera: 'amarilla', pista: 'Ahora la amarilla' },
  { haz: 'amarilla', dura: 1.5 },
  { quien: 'doctora', texto: '¡Listo! Con tu peso sé cuánta medicina darte si te enfermas.', haz: 'descansa', toma: 'tope', cara: { doctora: 'amable', nino: 'curioso' } },
  { quien: 'nino', texto: '¿Me aplasta?', haz: 'arriba', cara: { nino: 'nervios' }, toma: 'tope' },
  { quien: 'doctora', texto: 'No. Solo te toca el pelo.', cara: { doctora: 'amable' } },
  { espera: 'tope', pista: 'Baja el medidor', cara: { nino: 'estatua' } },
  { haz: 'baja', dura: 2, cara: { doctora: 'atenta' } },
  { quien: 'nino', texto: '¡Me despeinó!', cara: { nino: 'risa' } },
  { espera: 'estrella', pista: 'Pega su estrella', haz: 'marca', toma: 'estrella', cara: { nino: 'atento', doctora: 'amable' } },
  { haz: 'pega', dura: 1.3, cara: { nino: 'asombro' } },
  { quien: 'doctora', texto: 'La morada es de hace un año. ¡Mira cuánto creciste!', haz: 'compara', toma: 'medida', cara: { doctora: 'contenta' } },
  { quien: 'nino', texto: '¡Y ni me di cuenta!', cara: { nino: 'alegria' } },
  { quien: 'mama', texto: 'Con razón tus pantalones ya parecen shorts.', cara: { mama: 'sonrie' }, toma: 'mama', haz: 'sube' },
  { quien: 'doctora', texto: 'Cada quien crece a su ritmo.', haz: 'pone', cara: { doctora: 'amable', nino: 'juega' }, toma: 'todos' },
  { quien: 'nino', texto: '¿Y ahora qué?', haz: 'pregunta', cara: { nino: 'curioso' }, pausa: 2 },
  { fin: 'sigue' },
]);
// Lo que contestan si los tocas mientras esperan. Se van turnando.
export const TOQUES = {
  antes: { nino: [{ texto: '¡Soy una estatua!', cara: 'estatua' }, { texto: 'El piso está fresquito.', cara: 'juega' }], doctora: [{ texto: 'Respirar sí se vale.', cara: 'contenta' }, { texto: 'Pregúntame lo que quieras.', cara: 'amable' }], mama: [{ texto: 'Aquí estoy contigo.', cara: 'tierna' }] },
  despues: { nino: [{ texto: '¡Mi estrella!', cara: 'juega' }], doctora: [{ texto: '¡Qué buen equipo hicimos!', cara: 'contenta' }], mama: [{ texto: '¡Eres muy valiente!', cara: 'anima' }] },
};
