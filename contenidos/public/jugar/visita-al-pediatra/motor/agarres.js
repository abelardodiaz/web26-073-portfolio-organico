// Cómo se agarra cada cosa: dónde queda la muñeca, hacia dónde apuntan los dedos y mira la palma, y cuánto se dobla cada dedo.
// Los números salen de taller/agarres.mjs, que dobla cada dedo hasta que toca. Las formas son como las de motor/dedos.js.
import * as THREE from 'three';
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const AGARRES = {
  // el estetoscopio, en medidas de la mano [hacia los dedos, hacia el pulgar, hacia la palma]: centro de la campana, hacia dónde mira y por dónde sale la manguera
  campana: { lugar: [0.0928,0.031,0.0502], frente: [0.0933,-0.1244,0.9878], manguera: [-0.4807,-0.8745,-0.0648], forma: { ind: [27, 34, 7, -5], med: [27, 43, 34, 3], anu: [25, 44, 27, -4], men: [27, 44, 27, -9], pul: [48, -15, 8, 7, -5]} },
  // los juguetes con las dos manos, pegados al juguete: muñeca, dedos y palma en sus propios ejes. Hechos para manos de niño
  juguetes: {
    dinosaurio: { L: { pos: [.0563, .0662, -.0477], dedos: [.196, .054, .979], palma: [-.947, .268, .175], forma: { ind: [23, 27, 17, 3], med: [35, 33, 22, -3], anu: [33, 19, 12, -3], men: [27, 23, 15, -9], pul: [54, 28, -2, 44, 15] } },
      R: { pos: [-.0955, .0717, -.037], dedos: [.282, .392, .876], palma: [.934, .097, -.344], forma: { ind: [38, 31, 22, 1], med: [37, 39, 26, 2], anu: [45, 48, 25, -8], men: [11, 50, 29, 2], pul: [61, 3, 4, 8, 3] } } },
    carrito: { L: { pos: [.0863, .0465, -.0371], dedos: [.178, -.149, .973], palma: [-.97, .14, .199], forma: { ind: [38, 30, 18, 2], med: [33, 34, 19, 0], anu: [21, 35, 21, -3], men: [19, 38, 25, -8], pul: [37, 10, 0, 11, 12] } },
      R: { pos: [-.1005, .0311, -.0101], dedos: [.299, .394, .869], palma: [.944, .006, -.328], forma: { ind: [47, 42, 23, -5], med: [37, 31, 21, 2], anu: [33, 25, 19, -6], men: [18, 35, 22, -6], pul: [34, 4, -20, 14, 12] } } },
    cuento: { L: { pos: [.159, .0153, .0209], dedos: [-.766, .623, -.156], palma: [-.202, -.004, .979], forma: { ind: [4, 0, 2, 3], med: [2, 8, 5, 0], anu: [2, 7, 4, -4], men: [4, 3, 2, -8], pul: [82, -1, 33, 11, 11] } },
      R: { pos: [-.1591, .0153, .0209], dedos: [.766, .623, -.156], palma: [.202, -.003, .979], forma: { ind: [4, 1, 2, 3], med: [2, 8, 5, 0], anu: [2, 7, 4, -4], men: [4, 3, 2, -8], pul: [82, -1, 33, 10, 11] } } },
  },
  // manos descansando en las piernas, pegadas al muslo izquierdo; del otro lado se reflejan solas
  posada: {
    nino: { pos: [.0211, -.1235, .0913], dedos: [-.234, -.94, -.248], palma: [-.065, .269, -.961], forma: { ind: [36, 28, 16, 4], med: [36, 14, 6, -1], anu: [43, 6, -4, -5], men: [38, 41, 32, -9], pul: [4, -3, -16, 10, 12] } },
    mama: { pos: [.0154, -.1377, .0949], dedos: [-.194, -.98, .038], palma: [-.087, -.022, -.996], forma: { ind: [25, 20, 6, -6], med: [20, 17, 9, -4], anu: [16, 17, 10, -5], men: [22, 16, 8, -7], pul: [28, 4, 4, 17, 7] } },
    papa: { pos: [.0144, -.1474, .1134], dedos: [-.204, -.978, -.03], palma: [.12, .005, -.993], forma: { ind: [21, 16, 3, -3], med: [11, 22, 20, -4], anu: [18, 9, 6, -1], men: [28, 13, 8, -7], pul: [-2, 15, -25, 8, 15] } },
  },
  // la mano de un adulto en el hombro del niño (pegada a su pecho) o encima de su mano (pegada a su mano), del lado izquierdo de él
  hombro: {
    mama: { pos: [0.1522, 0.1553, -0.0547], dedos: [-0.232, -0.143, 0.962], palma: [-0.346, -0.912, -0.219], forma: { ind: [25, 15, 5, 3], med: [22, 20, 14, 0], anu: [16, 26, 15, -3], men: [10, 24, 14, -10], pul: [9, 12, 5, 8, 9]}},
    papa: { pos: [0.1545, 0.1601, -0.0554], dedos: [-0.222, -0.14, 0.965], palma: [-0.313, -0.927, -0.207], forma: { ind: [22, 25, 15, 4], med: [24, 27, 14, -1], anu: [26, 18, 11, -4], men: [26, 11, 7, -9], pul: [20, 9, 2, 7, 1]}},
  },
  encima: {
    // los dedos de ella llegan hasta sus nudillos, para que se vea la mano de él
    mama: { pos: [0.0527, 0.0515, -0.0522], dedos: [-0.073, -0.554, 0.829], palma: [-0.727, -0.54, -0.424], forma: { ind: [17, 20, 12, -6], med: [7, 34, 26, -1], anu: [19, 24, 14, -3], men: [17, 26, 16, -6], pul: [30, 8, 10, 8, 5] }},
    papa: { pos: [0.0399, 0.0268, 0.0101], dedos: [0.447, -0.858, -0.253], palma: [-0.877, -0.476, 0.065], forma: { ind: [23, 26, 18, 0], med: [15, 26, 13, 3], anu: [14, 22, 13, -5], men: [33, 7, -3, 2], pul: [21, -13, -24, 18, 34]}},
  },
  // el puño que toca la puerta: por dónde pega (los nudillos), en medidas de la mano, y qué punto llega primero
  toc: { pega: [.98, 0, .08], apoyo: [.0558, .0058, .0121] },
  // de la mano. ella: muñeca desde el punto entre los dos, y direcciones, en [hacia arriba, hacia él, hacia el frente]. el: su mano, pegada a la mano izquierda de ella (en papa, "ella" es papá)
  manitas: {
    mama: {
      ella: { lugar: [.80, 0, .03], dedos: [-0.72,0.274,0.638], palma: [-0.676,-0.071,-0.733], forma: { ind: [87, 42, 27, 2], med: [49, 28, 17, 4], anu: [30, 25, 16, -1], men: [19, 18, 10, -4], pul: [2, -1, -25, 52, 76]} },
      el: { pos: [-0.0065, -0.0519, 0.0004], dedos: [-0.32, 0.466, 0.825], palma: [0.774, 0.63, -0.056], forma: { ind: [69, 3, -1, 2], med: [82, 12, 2, 0], anu: [68, 35, 23, -3], men: [56, 40, 25, -7], pul: [-15, 8, 10, 17, 26]}},
    },
    papa: {
      ella: { lugar: [.85, 0, .045], dedos: [-0.743,0.201,0.638], palma: [-0.661,-0.075,-0.747], forma: { ind: [72, 59, 34, 3], med: [39, 81, 34, 8], anu: [29, 30, 14, 2], men: [19, 28, 18, -3], pul: [22, -22, -13, 40, 78]} },
      el: { pos: [0.0077, -0.0625, -0.0074], dedos: [-0.439, 0.259, 0.86], palma: [0.625, 0.776, 0.085], forma: { ind: [60, 0, -4, -1], med: [62, 13, 5, 3], anu: [41, 27, 18, -3], men: [22, 27, 18, -7], pul: [-15, -16, -19, 11, 33]}},
    },
  },
};
// un agarre pegado a algo (un objeto o un hueso) -> lo que pide alcanzar(). "o" necesita su matrixWorld al día
// lado: 1 como está, -1 reflejado para el otro lado del cuerpo
export const prende = (o, g, lado = 1) => { const f = ([x, y, z]) => v(x * lado, y, z); return { punto: f(g.pos).applyMatrix4(o.matrixWorld), dedos: f(g.dedos).transformDirection(o.matrixWorld), palma: f(g.palma).transformDirection(o.matrixWorld), apoyo: [0, 0, 0], forma: g.forma }; };
// giro que lleva los ejes a, b de la mano (en sus medidas) a las direcciones A, B del mundo. Devuelve { dedos, palma } para alcanzar()
export function manoPara(lado, a, b, A, B) {
  const m = ([d, t, n]) => v(d, lado === 'L' ? t : -t, n), base = (x, y) => { const p = x.clone().normalize(), q = y.clone().addScaledVector(p, -y.dot(p)).normalize(); return new THREE.Matrix4().makeBasis(p, q, v().crossVectors(p, q)); };
  const R = base(A, B).multiply(base(m(a), m(b)).transpose()), e = [v(), v(), v()]; R.extractBasis(...e); return { dedos: e[0], palma: e[2] };
}
// los ejes de una mano que todavía no llega: { punto, dedos, palma } -> la matriz que tendrá su hueso
export function marco(lado, { punto, dedos, palma }) {
  const s = lado === 'L' ? 1 : -1, S = Math.SQRT1_2, base = (x, y) => { const p = x.clone().normalize(), q = y.clone().addScaledVector(p, -y.dot(p)).normalize(); return new THREE.Matrix4().makeBasis(p, q, v().crossVectors(p, q)); };
  return base(dedos, palma).multiply(base(v(S * s, -S, 0), v(-S * s, -S, 0)).transpose()).setPosition(punto);
}
