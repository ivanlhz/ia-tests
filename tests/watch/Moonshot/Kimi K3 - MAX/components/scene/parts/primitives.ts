/**
 * Procedural geometry builders for the watch components.
 */
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Gear generator                                                      */
/* ------------------------------------------------------------------ */

export interface GearOptions {
  radius: number; // tip radius
  teeth: number;
  thickness: number;
  toothDepth?: number; // radial depth of a tooth
  holeRadius?: number; // center bore
  spokes?: number; // lightening holes (0 = solid)
  spokeHoleRadius?: number;
  /** Escape-wheel style hooked teeth. */
  sharp?: boolean;
  curveSegments?: number;
}

export function gearGeometry(opts: GearOptions): THREE.ExtrudeGeometry {
  const {
    radius,
    teeth,
    thickness,
    toothDepth = radius * 0.12,
    holeRadius = radius * 0.12,
    spokes = 0,
    sharp = false,
  } = opts;
  const root = radius - toothDepth;
  const shape = new THREE.Shape();
  const pitch = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a = i * pitch;
    const pt = (f: number, r: number): [number, number] => [
      Math.cos(a + pitch * f) * r,
      Math.sin(a + pitch * f) * r,
    ];
    if (sharp) {
      // hooked escape-wheel tooth: slow rise, fast drop
      const pts = [pt(0.0, root), pt(0.45, root), pt(0.62, radius), pt(0.72, radius * 0.995)];
      for (const [x, y] of pts) shape.lineTo(x, y);
    } else {
      const pts = [
        pt(0.0, root),
        pt(0.18, root),
        pt(0.32, radius),
        pt(0.58, radius),
        pt(0.72, root),
      ];
      for (const [x, y] of pts) shape.lineTo(x, y);
    }
  }
  shape.closePath();

  // center bore
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  // lightening holes between hub and rim
  if (spokes > 0) {
    const ring = (root + holeRadius) / 2;
    const hr = Math.min(
      opts.spokeHoleRadius ?? (root - holeRadius) * 0.3,
      (Math.PI * ring) / spokes / 2.6,
    );
    if (hr > 0.008) {
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2 + Math.PI / spokes;
        const p = new THREE.Path();
        p.absarc(Math.cos(a) * ring, Math.sin(a) * ring, hr, 0, Math.PI * 2, true);
        shape.holes.push(p);
      }
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.12,
    bevelSize: radius * 0.008,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.center();
  geo.rotateX(Math.PI / 2); // gear plane -> XZ, axis along Y
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Lathe helper                                                        */
/* ------------------------------------------------------------------ */

export function latheGeometry(
  profile: [number, number][],
  segments = 96,
): THREE.LatheGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y));
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Bent strap — a box curved downward around the wrist                 */
/* ------------------------------------------------------------------ */

export function bentStrapGeometry(
  length: number,
  width: number,
  thickness: number,
  bendRadius: number,
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(width, thickness, length, 3, 1, 32);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const y = pos.getY(i);
    // parametric distance along the strap, 0 at the lug end
    const t = (z + length / 2) / length;
    const arc = t * length;
    const angle = arc / bendRadius;
    const newZ = Math.sin(angle) * bendRadius - length / 2;
    const drop = (1 - Math.cos(angle)) * bendRadius;
    pos.setZ(i, newZ);
    pos.setY(i, y - drop);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Dauphine-style hand                                                 */
/* ------------------------------------------------------------------ */

export function handGeometry(
  length: number,
  width: number,
  tail: number,
  thickness: number,
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -tail);
  s.lineTo(width * 0.5, -tail * 0.15);
  s.lineTo(width * 0.28, length * 0.62);
  s.lineTo(0, length);
  s.lineTo(-width * 0.28, length * 0.62);
  s.lineTo(-width * 0.5, -tail * 0.15);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.5,
    bevelSize: width * 0.1,
    bevelSegments: 1,
  });
  // Lay flat: the hand points toward -Z (12 o'clock), thickness rises along
  // +Y, and the origin stays at the staff so rotation-y spins it correctly.
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Hairspring — flat Archimedean spiral tube                           */
/* ------------------------------------------------------------------ */

export function hairspringGeometry(
  coils: number,
  r0: number,
  r1: number,
  tubeRadius: number,
): THREE.TubeGeometry {
  const turns = coils * Math.PI * 2;
  const pts: THREE.Vector3[] = [];
  const n = 260;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns;
    const r = r0 + (r1 - r0) * t;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 320, tubeRadius, 5, false);
}

/* ------------------------------------------------------------------ */
/* Bridge — organic watchmaking plate shape                            */
/* ------------------------------------------------------------------ */

export function bridgeGeometry(
  outline: [number, number][],
  thickness: number,
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(outline[0][0], outline[0][1]);
  for (let i = 1; i < outline.length; i++) s.lineTo(outline[i][0], outline[i][1]);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateX(Math.PI / 2); // flat on XZ, thickness along -Y
  geo.computeVertexNormals();
  return geo;
}
