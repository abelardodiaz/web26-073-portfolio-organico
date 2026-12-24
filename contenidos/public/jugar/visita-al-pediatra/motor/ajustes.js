// AJUSTES DEL NIÑO: aqui se cambia todo lo que no es forma. Cada color es [con luz, en sombra].
export const NINO = {
  nombre: 'Niño 1',
  colores: {
    piel: ['#f8cda6', '#e29f80'], rubor: '#f0705c',
    pelo: ['#2f2b3d', '#1a1726'], brilloPelo: '#7f86ad',
    ojos: ['#3a1c14', '#8a4a22', '#e39a4a'],          // arriba, en medio, abajo del iris
    cejas: '#2a2233',
    sudadera: ['#ffcb2e', '#ee9a2b'], forro: ['#e79a26', '#c8741f'], cordones: ['#fffaf0', '#dccbd6'],
    short: ['#3f74e0', '#2d4fb0'], franja: ['#fffaf0', '#c9c6e6'],
    calcetines: ['#fffaf2', '#d8cbdc'],
    tenis: ['#ea3f34', '#b3283f'], suela: ['#fffaf2', '#d8cbdc'],
  },
  tamano: { head: .92 },                               // agranda o achica un hueso y todo lo que cuelga de el. Antes 1.08: su cabeza salía más grande que la de sus papás
  volumen: { pelo: [.93, .96, .94] },                  // cuánto abulta el pelo: ancho, alto y fondo (1 = como en el modelo)
  perfil: .23,                                         // cuánto se ensancha el ojo visto de lado (0 = nada). De frente no cambia
  piezas: {},                                          // { capucha: false } esconde esa pieza
};

// Una pose son puros angulos en grados: sirve igual para el niño, mama, papa o el pediatra, porque comparten huesos.
// Brazos: abre (hacia el lado), adelante, giro, codo, mano, dedos (0 abiertos, 1 puño). Piernas: adelante, abre, giro, rodilla, pie, punta.
export const PARADO = {
  cadera: {}, columna: {}, pecho: {}, cuello: {}, cabeza: {},
  brazoL: { abre: 17, adelante: 3, giro: 12, codo: 13, dedos: .26 }, brazoR: { abre: 17, adelante: 3, giro: 12, codo: 13, dedos: .26 },
  piernaL: { abre: 2.5, giro: 9 }, piernaR: { abre: 2.5, giro: 9 },
};

// Gesto de la cara, todo en numeros. I = ojo izquierdo del niño, D = derecho.
export const TRANQUILO = {
  abreI: 1, abreD: 1, felizI: 0, felizD: 0, miraX: 0, miraY: 0, iris: 1, pupila: 1,
  cejaIy: 0, cejaDy: 0, cejaIa: 0, cejaDa: 0, bocaW: 17, bocaA: 0, bocaC: 5.5, bocaO: 0, rubor: .55, onda: 0, ondaF: 0, brillo: 0, gota: 0, gotaY: 0,
};
