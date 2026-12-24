// EL CAPÍTULO: qué viñetas tiene y en qué orden. Para agregar una: su guion y su armado en vinetas/, y un renglón aquí.
// Papá es opcional en la sala: para quitarlo, sacarlo de "personajes" y borrar GUION y TOMAS de ese renglón.
//   techo: acostado, qué parte de arriba se deja libre para los globos (si no dice, .2).
//   otras: renglones que dependen de lo que escojan, para bajar sus voces desde antes.
//   cartucho: el letrerito del principio, como en las historietas. personajes: a quién hay que bajar antes de verla.
import * as Sala from './vinetas/sala.js';
import * as Puerta from './vinetas/puerta.js';
import * as Bascula from './vinetas/bascula.js';
import * as Consultorio from './vinetas/consultorio.js';
import { JUGUETES } from './vinetas/juguetes.js';
import { armar as armarSala } from './vinetas/armado-sala.js';
import { armar as armarPuerta } from './vinetas/armado-puerta.js';
import { armar as armarBascula } from './vinetas/armado-bascula.js';
import { armar as armarConsultorio } from './vinetas/armado-consultorio.js';
export const CAPITULO = [
  { id: 'sala', cartucho: 'En la sala de espera', personajes: ['nino', 'mama', 'papa'], ...Sala, GUION: Sala.GUION_PAPA, TOMAS: Sala.TOMAS_PAPA, otras: Object.values(JUGUETES).map(j => ({ quien: 'nino', texto: j.dice })), armar: armarSala },
  { id: 'puerta', cartucho: '¡Ya es su turno!', personajes: ['nino', 'mama'], ...Puerta, armar: armarPuerta },
  { id: 'bascula', cartucho: 'Mira cuánto creciste', techo: .26, personajes: ['nino', 'mama', 'doctora'], ...Bascula, armar: armarBascula },
  { id: 'consultorio', cartucho: 'Con la doctora', techo: .26, personajes: ['nino', 'mama', 'doctora'], ...Consultorio, armar: armarConsultorio },
];
