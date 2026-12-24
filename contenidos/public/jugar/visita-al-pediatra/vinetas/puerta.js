// VIÑETA "La puerta": todo lo que se lee, en qué orden pasa y cómo se ve.
// Datos revisados: apretar la mano de alguien de confianza ayuda en los momentos difíciles (Nationwide Children's Hospital, "Helping Children Cope During Visits to the Doctor", 6 a 12 años);
// saber que su familia entra con él quita miedo (Nemours KidsHealth).
import { conTiempo } from './lectura.js';
export const TOMAS = {
  todos: { mira: [.02, .80, -.2], alto: 1.66, ancho: 1.12, gira: -6, sube: 3 },
  manos: { mira: [-.11, .84, -.2], alto: 1.2, ancho: .92, gira: -10, sube: 4 },
  puerta: { mira: [.05, .86, -.3], alto: 1.5, ancho: 1.2, gira: -9, sube: 3 },
};
export const GUION = conTiempo([
  { quien: 'nino', texto: '¿Y si me da miedo?', haz: 'tapa', cara: { nino: 'nervios', mama: 'tierna' }, toma: 'todos' },
  { quien: 'mama', texto: 'Me aprietas la mano, bien fuerte.', haz: 'destapa' },
  { espera: 'mano', pista: 'Toca su mano', toma: 'manos' },
  { haz: 'aprieta', dura: 1.3, cara: { nino: 'atento', mama: 'tierna' } },
  { quien: 'nino', texto: '¡Así sí me animo!', cara: { nino: 'curioso' }, toma: 'puerta' },
  { espera: 'puerta', pista: 'Toca la puerta', toma: 'puerta' },
  { haz: 'toca', dura: 1.5, cara: { nino: 'atento' } },
  { quien: 'puerta', texto: '¡Adelante!', haz: 'abre', pausa: 1.5 },
  { quien: 'nino', texto: '¡Vamos, mamá!', haz: 'paso', cara: { nino: 'valiente', mama: 'contenta' }, toma: 'todos', pausa: 2.4 },
  { fin: 'sigue' },
]);
export const TOQUES = {
  antes: { nino: [{ texto: '¡Qué puerta tan grande!', cara: 'curioso' }, { texto: 'Poquito a poquito.', cara: 'valiente' }], mama: [{ texto: 'Vamos a tu ritmo.', cara: 'tierna' }, { texto: 'Entro contigo.', cara: 'amable' }] },
  despues: { nino: [{ texto: '¡Un pasito y ya!', cara: 'valiente' }], mama: [{ texto: '¡Qué valiente!', cara: 'contenta' }] },
};
