// Cube rotations for axis diversification: T(s)[R(p)] = R(s[p]) — rotate the sticker
// positions and relabel the colours by the same rotation — keeps the centres fixed,
// so T(s) is a valid facelet string. Solving T(s) with moves m' gives a solution for
// s as R^-1(m'). Different rotations put a different face pair on the U/D axis, so
// the two-phase search explores a genuinely different tree per rotation.

import { FACES } from './cube.mjs';

// 3D coords of facelet index i (face*9 + row*3 + col), Kociemba order:
// U rows run B->F, D rows F->B, each face read row by row from outside.
const FACE_NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
function coords(i) {
  const face = FACES[(i / 9) | 0];
  const r = ((i % 9) / 3) | 0;
  const c = i % 3;
  switch (face) {
    case 'U': return [-1 + c, 1, -1 + r];
    case 'R': return [1, 1 - r, 1 - c];
    case 'F': return [-1 + c, 1 - r, 1];
    case 'D': return [-1 + c, -1, 1 - r];
    case 'L': return [-1, 1 - r, -1 + c];
    case 'B': return [1 - c, 1 - r, -1];
  }
}
// A facelet is identified by (position, normal): two stickers of one cubie share a position.
const COORD_TO_INDEX = new Map();
for (let i = 0; i < 54; i++) {
  const face = FACES[(i / 9) | 0];
  COORD_TO_INDEX.set(coords(i).join(',') + '|' + FACE_NORMAL[face].join(','), i);
}
const FACE_OF = (x, y, z) => (x === 1 ? 'R' : x === -1 ? 'L' : y === 1 ? 'U' : y === -1 ? 'D' : z === 1 ? 'F' : 'B');

// Rotation matrices (right-hand rule, +90 degrees).
const ROT = {
  X: ([x, y, z]) => [x, -z, y],
  Y: ([x, y, z]) => [z, y, -x],
  Z: ([x, y, z]) => [-y, x, z],
};
const INV = {
  X: ([x, y, z]) => [x, z, -y],
  Y: ([x, y, z]) => [-z, y, x],
  Z: ([x, y, z]) => [y, -x, z],
};

function fromParts(perm, faceMap, invFaceMap) {
  return {
    perm,
    faceMap,
    invFaceMap,
    // Rotated facelet string.
    apply(s) {
      const out = new Array(54);
      for (let i = 0; i < 54; i++) out[perm[i]] = faceMap[FACES.indexOf(s[i])];
      return out.join('');
    },
    // Map a move number from the rotated world back to the original world.
    unmapMove(m) {
      const face = (m / 3) | 0;
      const power = m % 3;
      return FACES.indexOf(invFaceMap[face]) * 3 + power;
    },
  };
}

/** A +90 degree rotation about the named axis. */
export function makeRotation(axis) {
  const R = ROT[axis];
  const Ri = INV[axis];
  const perm = new Array(54); // perm[i] = new index of facelet i
  for (let i = 0; i < 54; i++) {
    const face = FACES[(i / 9) | 0];
    perm[i] = COORD_TO_INDEX.get(R(coords(i)).join(',') + '|' + R(FACE_NORMAL[face]).join(','));
  }
  // faceMap[f] = new face of old face f (for colour relabelling).
  const faceMap = FACES.split('').map((f) => FACE_OF(...R(FACE_NORMAL[f])));
  const invFaceMap = FACES.split('').map((f) => FACE_OF(...Ri(FACE_NORMAL[f])));
  return fromParts(perm, faceMap, invFaceMap);
}

/** Rotation applying r1 first, then r2. */
export function composeRotation(r1, r2) {
  const perm = new Array(54);
  for (let i = 0; i < 54; i++) perm[i] = r2.perm[r1.perm[i]];
  const faceMap = Array.from({ length: 6 }, (_, i) => r2.faceMap[FACES.indexOf(r1.faceMap[i])]);
  const invFaceMap = Array.from({ length: 6 }, (_, i) => r1.invFaceMap[FACES.indexOf(r2.invFaceMap[i])]);
  return fromParts(perm, faceMap, invFaceMap);
}

/** Identity rotation. */
export const IDENTITY = fromParts(
  Array.from({ length: 54 }, (_, i) => i),
  FACES.split(''),
  FACES.split(''),
);
