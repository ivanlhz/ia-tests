import * as THREE from "three";

/**
 * Live registry of watch part groups. The procedural watch registers each
 * addressable group here on mount; the frame loop, camera rig and annotation
 * tracker read from it. A production GLB with identically named nodes can be
 * dropped in later — anything that registers the same ids keeps working.
 */

export interface PartEntry {
  group: THREE.Group;
  base: THREE.Vector3;
  baseRot: THREE.Euler;
}

export const partRegistry = new Map<string, PartEntry>();

export function registerPart(id: string, group: THREE.Group): () => void {
  partRegistry.set(id, {
    group,
    base: group.position.clone(),
    baseRot: group.rotation.clone(),
  });
  return () => {
    partRegistry.delete(id);
  };
}

/** Refs to the continuously animated mechanical elements. */
export const mechanics: {
  balanceWheel: THREE.Object3D | null;
  hairspring: THREE.Object3D | null;
  escapeWheel: THREE.Object3D | null;
  palletFork: THREE.Object3D | null;
  gearCenter: THREE.Object3D | null;
  gearThird: THREE.Object3D | null;
  gearFourth: THREE.Object3D | null;
  barrelRatchet: THREE.Object3D | null;
  rotor: THREE.Object3D | null;
  smallSeconds: THREE.Object3D | null;
  handHour: THREE.Object3D | null;
  handMinute: THREE.Object3D | null;
} = {
  balanceWheel: null,
  hairspring: null,
  escapeWheel: null,
  palletFork: null,
  gearCenter: null,
  gearThird: null,
  gearFourth: null,
  barrelRatchet: null,
  rotor: null,
  smallSeconds: null,
  handHour: null,
  handMinute: null,
};
