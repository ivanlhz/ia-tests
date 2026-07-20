import * as THREE from "three";

/**
 * Procedural geometry for the placeholder watch. Every generator is cached
 * so repeated mounts reuse buffers. All parts are sized against a case
 * radius of 1.45 units (≈ 40 mm at 1 unit ≈ 13.8 mm).
 */

const cache = new Map<string, THREE.BufferGeometry>();

function cached(key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = cache.get(key);
  if (!g) {
    g = build();
    cache.set(key, g);
  }
  return g;
}

/** Involute-ish gear built from a 2D shape and extruded. Teeth are simple
 *  trapezoids — convincing at watch scale without heavy vertex counts. */
export function gearGeometry(radius: number, teeth: number, depth: number, hub = 0.22): THREE.BufferGeometry {
  return cached(`gear-${radius}-${teeth}-${depth}-${hub}`, () => {
    const shape = new THREE.Shape();
    const inner = radius * 0.86;
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * step;
      const a1 = a + step * 0.22;
      const a2 = a + step * 0.34;
      const a3 = a + step * 0.66;
      const a4 = a + step * 0.78;
      if (i === 0) shape.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      shape.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
      shape.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
      shape.lineTo(Math.cos(a3) * radius, Math.sin(a3) * radius);
      shape.lineTo(Math.cos(a4) * inner, Math.sin(a4) * inner);
    }
    shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, radius * hub, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}

/** Escape wheel — pointed asymmetric teeth. */
export function escapeWheelGeometry(radius: number, depth: number): THREE.BufferGeometry {
  return cached(`escape-${radius}-${depth}`, () => {
    const teeth = 15;
    const shape = new THREE.Shape();
    const inner = radius * 0.7;
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * step;
      if (i === 0) shape.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      shape.lineTo(Math.cos(a + step * 0.55) * radius, Math.sin(a + step * 0.55) * radius);
      shape.lineTo(Math.cos(a + step * 0.62) * inner, Math.sin(a + step * 0.62) * inner);
      shape.lineTo(Math.cos(a + step) * inner, Math.sin(a + step) * inner);
    }
    shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, radius * 0.16, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 4 });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}

/** Archimedean spiral hairspring as a thin tube. */
export function hairspringGeometry(): THREE.BufferGeometry {
  return cached("hairspring", () => {
    const pts: THREE.Vector3[] = [];
    const turns = 5.5;
    const n = 220;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const a = k * turns * Math.PI * 2;
      const r = 0.035 + k * 0.235;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 260, 0.0075, 5, false);
  });
}

/** Pallet fork — anchor shape from a 2D outline. */
export function palletForkGeometry(): THREE.BufferGeometry {
  return cached("pallet", () => {
    const s = new THREE.Shape();
    s.moveTo(-0.035, -0.3);
    s.lineTo(0.035, -0.3);
    s.lineTo(0.028, 0.12);
    s.lineTo(0.17, 0.24);
    s.lineTo(0.13, 0.3);
    s.lineTo(0.012, 0.2);
    s.lineTo(-0.012, 0.2);
    s.lineTo(-0.13, 0.3);
    s.lineTo(-0.17, 0.24);
    s.lineTo(-0.028, 0.12);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false });
    g.translate(0, 0, -0.0225);
    return g;
  });
}

/** Openworked automatic rotor — half disc with an inner cutout. */
export function rotorGeometry(): THREE.BufferGeometry {
  return cached("rotor", () => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 1.02, -Math.PI * 0.12, Math.PI * 1.12, false);
    s.lineTo(Math.cos(Math.PI * 1.12) * 0.24, Math.sin(Math.PI * 1.12) * 0.24);
    s.absarc(0, 0, 0.24, Math.PI * 1.12, -Math.PI * 0.12, true);
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0.62, 0.26, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 32 });
    g.translate(0, 0, -0.025);
    return g;
  });
}

/** Skeletonized movement bridge — elongated plate with jewel holes. */
export function bridgeGeometry(w: number, h: number, depth: number, key: string): THREE.BufferGeometry {
  return cached(`bridge-${key}`, () => {
    const s = new THREE.Shape();
    const r = Math.min(w, h) * 0.3;
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    s.closePath();
    const h1 = new THREE.Path();
    h1.absarc(-w * 0.26, 0, Math.min(w, h) * 0.13, 0, Math.PI * 2, true);
    const h2 = new THREE.Path();
    h2.absarc(w * 0.26, 0, Math.min(w, h) * 0.13, 0, Math.PI * 2, true);
    s.holes.push(h1, h2);
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 10 });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}

/** Watch hand: tapered dauphine-style blade. */
export function handGeometry(length: number, width: number, key: string): THREE.BufferGeometry {
  return cached(`hand-${key}`, () => {
    const s = new THREE.Shape();
    s.moveTo(0, -length * 0.18);
    s.lineTo(width * 0.62, 0);
    s.lineTo(width * 0.5, length * 0.62);
    s.lineTo(0, length);
    s.lineTo(-width * 0.5, length * 0.62);
    s.lineTo(-width * 0.62, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 });
    g.translate(0, 0, -0.009);
    return g;
  });
}

/** Slender chronograph seconds hand with counterweight. */
export function chronoHandGeometry(length: number): THREE.BufferGeometry {
  return cached(`chrono-${length}`, () => {
    const s = new THREE.Shape();
    s.moveTo(-0.016, -length * 0.3);
    s.lineTo(0.016, -length * 0.3);
    s.lineTo(0.007, length);
    s.lineTo(-0.007, length);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false });
    g.translate(0, 0, -0.007);
    return g;
  });
}

/** Case band profile — lathe of a gently curved side wall. */
export function caseBandGeometry(): THREE.BufferGeometry {
  return cached("caseband", () => {
    const pts: THREE.Vector2[] = [];
    // Profile from back (-y) to front (+y), lathed around Y.
    const profile: [number, number][] = [
      [1.18, -0.3], [1.36, -0.26], [1.45, -0.12], [1.47, 0.0],
      [1.45, 0.12], [1.38, 0.24], [1.24, 0.3],
    ];
    profile.forEach(([x, y]) => pts.push(new THREE.Vector2(x, y)));
    const g = new THREE.LatheGeometry(pts, 96);
    g.rotateX(Math.PI / 2); // watch axis → Z
    return g;
  });
}

/** Strap segment with a subtle longitudinal curve and taper. */
export function strapGeometry(): THREE.BufferGeometry {
  return cached("strap", () => {
    const g = new THREE.BoxGeometry(0.92, 2.15, 0.13, 6, 24, 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      // 0 at lug end … 1 at tail; clamped so float error never goes
      // negative (pow(negative, 1.6) is NaN).
      const k = Math.min(1, Math.max(0, (y + 1.075) / 2.15));
      // Taper toward the tail and curve away from the wrist.
      pos.setX(i, x * (1 - k * 0.24));
      pos.setZ(i, pos.getZ(i) - Math.pow(k, 1.6) * 0.55);
    }
    g.computeVertexNormals();
    return g;
  });
}

export function disposeGeometryCache() {
  cache.forEach((g) => g.dispose());
  cache.clear();
}
