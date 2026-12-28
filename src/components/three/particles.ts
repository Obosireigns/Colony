/* The ring's outer edge is 1. The other sizes are measured from homepage H. */
const SPHERE_RADIUS = 0.62;
const RING_CENTRE = 0.92;
const RING_SPREAD = 0.085;

const SPHERE_COUNT = 2600;
const RING_COUNT = 6500;

/** Random numbers from a fixed start, so the orb looks the same every visit. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Particles filling a ball. */
export function createSpherePositions() {
  const random = createRandom(7);
  const positions = new Float32Array(SPHERE_COUNT * 3);
  for (let i = 0; i < SPHERE_COUNT; i++) {
    const radius = SPHERE_RADIUS * Math.cbrt(random());
    const angle = random() * Math.PI * 2;
    const y = random() * 2 - 1;
    const flat = Math.sqrt(1 - y * y);
    positions[i * 3] = radius * flat * Math.cos(angle);
    positions[i * 3 + 1] = radius * y;
    positions[i * 3 + 2] = radius * flat * Math.sin(angle);
  }
  return positions;
}

/** Particles in a flat ring that faces the viewer, thickest in the middle. */
export function createRingPositions() {
  const random = createRandom(21);
  const positions = new Float32Array(RING_COUNT * 3);
  for (let i = 0; i < RING_COUNT; i++) {
    const angle = random() * Math.PI * 2;
    const radius = RING_CENTRE + (random() + random() - 1) * RING_SPREAD;
    positions[i * 3] = radius * Math.cos(angle);
    positions[i * 3 + 1] = radius * Math.sin(angle);
    positions[i * 3 + 2] = (random() + random() - 1) * RING_SPREAD * 0.6;
  }
  return positions;
}
