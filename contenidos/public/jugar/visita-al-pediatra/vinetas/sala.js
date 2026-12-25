// VIÑETA "La sala de espera": todo lo que se lee, en qué orden pasa y cómo se ve. Cambiar textos aquí no toca nada más.
// Datos de salud revisados: en la revisión pesan, miden y escuchan; el niño puede preguntar y su familia se queda con él (Nemours KidsHealth, "Preparing Your Child for Visits to the Doctor");
// en la sala se espera un rato y ayuda llevar un juguete que el niño escoja (Children's Hospital of Philadelphia, "When Your Child is Afraid of the Doctor").
import { JUGUETES } from './juguetes.js';
import { conTiempo } from './lectura.js';
export const TOMAS = {
  todos: { mira: [0, .74, 0], alto: 1.52, ancho: 1.18, gira: 4, sube: 5 },
  cerca: { mira: [-.16, .92, -.1], alto: 1.0, ancho: .92, gira: 6, sube: 4 },
  mesa: { mira: [0, .62, .05], alto: 1.3, ancho: 1.14, gira: 5, sube: 9 },
};
// con papá en la tercera silla se abre un poco la toma
export const TOMAS_PAPA = { ...TOMAS, todos: { ...TOMAS.todos, mira: [0, .76, 0], alto: 1.6, ancho: 1.36 }, cerca: { ...TOMAS.cerca, mira: [0, .90, -.1], alto: 1.16, ancho: 1.26 }, mesa: { ...TOMAS.mesa, mira: [.01, .66, .05], alto: 1.42, ancho: 1.34, acostado: { mira: [.17, .47, .1], alto: .98, ancho: 1.3 } },
  portada: { mira: [0, .95, 0], alto: 2.12, ancho: 1.36, gira: 4, sube: 4 } };   // la portada: más aire arriba para el título. acostado: lo que cambia con el celular de lado
// "estado" se comparte entre viñetas: guarda qué juguete escogió. armado-sala.js lo conecta con conEstado().
let estado = {}; export const conEstado = e => { estado = e; };
export const GUION = conTiempo([
  { quien: 'nino', texto: '¿Ya nos toca, mamá?', cara: { nino: 'nervios', mama: 'tierna' }, toma: 'todos' },
  { quien: 'mama', texto: 'Falta uno. Somos el número 8.', haz: 'letrero' },
  { quien: 'nino', texto: 'Siento mariposas en la panza.', cara: { nino: 'nervios' }, toma: 'cerca' },
  { quien: 'mama', texto: 'Es normal. ¿Qué quieres preguntar?', haz: 'duda' },
  { espera: 'duda', pista: 'Toca su pregunta' },
  { quien: 'nino', texto: '¿Qué me va a hacer la doctora?', haz: 'pregunta', cara: { nino: 'curioso' } },
  { quien: 'mama', texto: 'Te pesa, te mide y escucha tu corazón.', cara: { mama: 'amable' } },
  { quien: 'mama', texto: 'Y yo me quedo contigo.', haz: 'mano', cara: { mama: 'tierna', nino: 'atento' } },
  { espera: 'juguete', pista: 'Escoge con qué jugar', toma: 'mesa', cara: { nino: 'curioso' } },
  { haz: 'toma', dura: 1.15 },
  { quien: 'nino', get texto() { return JUGUETES[estado.juguete]?.dice || '¡Este me acompaña!'; }, cara: { nino: 'juega' }, toma: 'cerca' },
  { haz: 'turno', dura: 1.7, toma: 'todos', cara: { nino: 'asombro' } },
  { quien: 'nino', texto: '¡El 8! ¡Nos toca!', haz: 'apunta', cara: { nino: 'atento', mama: 'amable' } },
  { quien: 'mama', texto: '¿Listo?' },
  { quien: 'nino', texto: 'Más o menos… ¡pero voy!', haz: 'masOMenos', cara: { nino: 'valiente', mama: 'contenta' } },
  { fin: 'sigue' },
]);
// si papá está en la sala, se despide aquí y ya no hace falta en la puerta
export const GUION_PAPA = [...GUION.slice(0, -1), ...conTiempo([{ quien: 'papa', texto: 'Aquí los espero, campeón.', cara: { papa: 'contenta', nino: 'valiente' } }]), GUION.at(-1)];
// Lo que contestan si los tocas mientras esperan. Se van turnando.
export const TOQUES = {
  antes: { nino: [{ texto: '¿Falta mucho?', cara: 'nervios' }, { texto: 'Mis pies no llegan al piso.', cara: 'curioso' }], mama: [{ texto: 'Aquí estoy, mi amor.', cara: 'tierna' }, { texto: 'Puedes preguntar lo que quieras.', cara: 'amable' }], papa: [{ texto: 'A mí también me ponía nervioso.', cara: 'amable' }, { texto: 'Lo estás haciendo muy bien.', cara: 'contenta' }] },
  despues: { nino: [{ texto: '¡Ya casi entramos!', cara: 'valiente' }], mama: [{ texto: '¡Qué bien esperaste!', cara: 'contenta' }], papa: [{ texto: '¡Tú puedes!', cara: 'contenta' }] },
};
