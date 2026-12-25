// VIÑETA "El corazón": todo lo que se lee, en qué orden pasa y cómo se ve. Cambiar textos aquí no toca nada más.
// Datos de salud revisados: el estetoscopio no duele, puede sentirse frío o dar cosquillas (UR Medicine Golisano Children's Hospital),
// y deja oír el corazón y el aire de los pulmones (Nemours KidsHealth).
// Mamá se queda con él: tenerla cerca le quita miedo (Nemours KidsHealth). Tener miedo y poder a la vez también se vale.
import { conTiempo } from './lectura.js';
// chico: lo que cambia en un celular corto y acostado, para que el globo de la doctora no le tape la cara
export const TOMAS = {
  todos: { mira: [-.05, .85, .05], alto: 1.60, ancho: 1.02, gira: 3, sube: 4 },
  cerca: { mira: [-.03, .99, .08], alto: 1.12, ancho: .86, gira: 6, sube: 3 },
  pecho: { mira: [.045, .98, .1], alto: .93, ancho: .70, gira: 8, sube: 2, chico: { mira: [-.21, .98, .1] } },
  familia: { mira: [.17, .82, .05], alto: 1.66, ancho: 1.34, gira: 2, sube: 4 },
};
export const GUION = conTiempo([
  { quien: 'doctora', texto: 'Ahora voy a escuchar tu corazón.', cara: { doctora: 'amable', nino: 'nervios' }, toma: 'todos' },
  { quien: 'nino', texto: '¿Y eso duele?', haz: 'apunta', cara: { nino: 'nervios' } },
  { quien: 'doctora', texto: 'No duele. A lo mejor se siente frío o da cosquillas.', haz: 'explica' },
  { quien: 'mama', texto: 'Aquí estoy contigo.' },
  { espera: 'estetoscopio', pista: 'Toca el estetoscopio' },
  { haz: 'saca', dura: 1.3, toma: 'cerca', cara: { nino: 'atento', doctora: 'amable' } },
  { haz: 'acerca', dura: 1, cara: { doctora: 'atenta' } },
  { quien: 'nino', texto: '¡Uy, está frío!', cara: { nino: 'frio' }, pausa: .9 },
  { haz: 'corazon', dura: 1.5, toma: 'pecho', cara: { nino: 'asombro' } },
  { quien: 'doctora', texto: '¡Mira! Así late tu corazón.' },
  { quien: 'doctora', texto: 'Ahora respira despacito, conmigo.', haz: 'respira', cara: { nino: 'calma', doctora: 'calma' }, pausa: 5.2 },
  { quien: 'nino', texto: '¡Ya no me da miedo!', toma: 'cerca', cara: { nino: 'alegria', doctora: 'contenta' } },
  { quien: 'doctora', texto: '¡Muy bien! Tu corazón se oye clarito.', haz: 'contentos' },
  { haz: 'familia', dura: 1.2, cara: { mama: 'anima', nino: 'alegria' }, toma: 'familia' },
  { quien: 'mama', texto: '¡Lo hiciste muy bien!' },
  { quien: 'nino', texto: 'Tuve miedo… ¡y sí pude!', cara: { nino: 'alegria', mama: 'sonrie', doctora: 'contenta' }, pausa: 1.6 },
  { fin: 'repite', letrero: 'Fin' },
]);
// Lo que contestan si los tocas mientras esperan. Se van turnando.
export const TOQUES = {
  antes: { mama: [{ texto: 'Aquí estoy contigo.', cara: 'tierna' }], nino: [{ texto: 'Tengo poquitos nervios.', cara: 'nervios' }, { texto: '¡Ji, ji! ¡Cosquillas!', cara: 'alegria' }], doctora: [{ texto: 'Es normal tener nervios. Aquí estoy contigo.', cara: 'amable' }, { texto: 'Pregúntame lo que quieras.', cara: 'amable' }] },
  despues: { mama: [{ texto: '¡Eres muy valiente!', cara: 'anima' }, { texto: 'La próxima vez también vengo contigo.', cara: 'tierna' }], nino: [{ texto: '¡Mi corazón hace pum, pum!', cara: 'alegria' }, { texto: '¡Otra vez, otra vez!', cara: 'alegria' }], doctora: [{ texto: '¡Qué buen equipo hicimos!', cara: 'contenta' }, { texto: 'También sirve para oír tus pulmones.', cara: 'amable' }] },
};
