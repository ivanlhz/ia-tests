/**
 * Shared PBR material factory. Every material instance registers itself with
 * a part id so the frame loop can dim groups (escapement beat) and highlight
 * hovered/selected parts without React re-renders.
 */
import * as THREE from "three";
import {
  brushedRoughness,
  dialTexture,
  genevaTexture,
  knurlBump,
  leatherTexture,
  perlageTexture,
  subdialTexture,
} from "@/lib/textures";
import { store, type QualityTier } from "@/lib/store";

export type MatMap = Record<string, THREE.MeshPhysicalMaterial>;

/** partId -> materials, for dimming + highlight passes. */
export const partMaterials = new Map<string, THREE.Material[]>();

export function registerPartMaterials(id: string, mats: THREE.Material[]) {
  for (const m of mats) {
    const mp = m as THREE.MeshPhysicalMaterial;
    if (mp.userData.baseColor === undefined) {
      mp.userData.baseColor = mp.color.clone();
      mp.userData.baseEnv = mp.envMapIntensity;
      mp.userData.baseEmissiveIntensity = mp.emissiveIntensity ?? 1;
    }
  }
  partMaterials.set(id, mats);
}

export function unregisterPartMaterials(id: string) {
  partMaterials.delete(id);
}

/** Base materials shared by reference (read-only use, e.g. raycast meshes). */
export function createMaterials(quality: QualityTier): MatMap {
  const transmission = quality !== "low";
  const brushed = brushedRoughness();

  const titanium = new THREE.MeshPhysicalMaterial({
    color: "#9b9c99",
    metalness: 1,
    roughness: 0.42,
    roughnessMap: brushed,
    envMapIntensity: 1.05,
  });
  (titanium as unknown as { anisotropy: number }).anisotropy = 0.6;

  const polished = new THREE.MeshPhysicalMaterial({
    color: "#c9cac5",
    metalness: 1,
    roughness: 0.08,
    envMapIntensity: 1.25,
  });

  const darkSteel = new THREE.MeshPhysicalMaterial({
    color: "#4c4d4b",
    metalness: 1,
    roughness: 0.32,
    envMapIntensity: 0.9,
  });

  const gold = new THREE.MeshPhysicalMaterial({
    color: "#c8a66a",
    metalness: 1,
    roughness: 0.24,
    envMapIntensity: 1.2,
  });

  const goldBright = new THREE.MeshPhysicalMaterial({
    color: "#e2c98f",
    metalness: 1,
    roughness: 0.12,
    envMapIntensity: 1.35,
  });

  const brass = new THREE.MeshPhysicalMaterial({
    color: "#b08d57",
    metalness: 1,
    roughness: 0.38,
    envMapIntensity: 1.0,
  });

  const dial = new THREE.MeshPhysicalMaterial({
    map: dialTexture(),
    color: "#ffffff",
    metalness: 0.12,
    roughness: 0.56,
    envMapIntensity: 0.55,
  });

  const subdial = new THREE.MeshPhysicalMaterial({
    map: subdialTexture("chrono"),
    color: "#ffffff",
    metalness: 0.2,
    roughness: 0.52,
    envMapIntensity: 0.7,
  });

  const subdialSeconds = new THREE.MeshPhysicalMaterial({
    map: subdialTexture("seconds"),
    color: "#ffffff",
    metalness: 0.2,
    roughness: 0.52,
    envMapIntensity: 0.7,
  });

  const rehaut = new THREE.MeshPhysicalMaterial({
    color: "#1a1815",
    metalness: 0.4,
    roughness: 0.55,
    envMapIntensity: 0.6,
  });

  const sapphire = transmission
    ? new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        metalness: 0,
        roughness: 0.035,
        transmission: 1,
        thickness: 0.06,
        ior: 1.76,
        envMapIntensity: 0.32,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        specularIntensity: 0.28,
      })
    : new THREE.MeshPhysicalMaterial({
        color: "#cfd6d4",
        metalness: 0,
        roughness: 0.05,
        transparent: true,
        opacity: 0.16,
        envMapIntensity: 0.32,
        clearcoat: 1,
      });

  const ruby = new THREE.MeshPhysicalMaterial({
    color: "#8e1d2c",
    metalness: 0.15,
    roughness: 0.18,
    transmission: transmission ? 0.45 : 0,
    thickness: 0.08,
    ior: 1.76,
    envMapIntensity: 1.3,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });

  const bridge = new THREE.MeshPhysicalMaterial({
    map: genevaTexture("#8f8d88", "#7b7974"),
    color: "#ffffff",
    metalness: 1,
    roughness: 0.34,
    envMapIntensity: 1.05,
  });

  const plate = new THREE.MeshPhysicalMaterial({
    map: perlageTexture(),
    color: "#ffffff",
    metalness: 1,
    roughness: 0.42,
    envMapIntensity: 0.95,
  });

  const gearSteel = new THREE.MeshPhysicalMaterial({
    color: "#c2bfae",
    metalness: 1,
    roughness: 0.22,
    envMapIntensity: 1.15,
  });

  const gearBrass = new THREE.MeshPhysicalMaterial({
    color: "#c9a86b",
    metalness: 1,
    roughness: 0.3,
    envMapIntensity: 1.1,
  });

  const blued = new THREE.MeshPhysicalMaterial({
    color: "#3d5570",
    metalness: 1,
    roughness: 0.2,
    envMapIntensity: 1.2,
  });

  const hairspringMat = new THREE.MeshPhysicalMaterial({
    color: "#5a6d84",
    metalness: 1,
    roughness: 0.28,
    envMapIntensity: 1.1,
  });

  const leather = new THREE.MeshPhysicalMaterial({
    map: leatherTexture(),
    color: "#ffffff",
    metalness: 0,
    roughness: 0.86,
    envMapIntensity: 0.5,
    sheen: 0.4,
    sheenColor: new THREE.Color("#4a3626"),
  });

  const crown = new THREE.MeshPhysicalMaterial({
    color: "#9b9c99",
    metalness: 1,
    roughness: 0.4,
    bumpMap: knurlBump(),
    bumpScale: 0.6,
    envMapIntensity: 1.05,
  });

  return {
    titanium,
    polished,
    darkSteel,
    gold,
    goldBright,
    brass,
    dial,
    subdial,
    subdialSeconds,
    rehaut,
    sapphire,
    ruby,
    bridge,
    plate,
    gearSteel,
    gearBrass,
    blued,
    hairspring: hairspringMat,
    leather,
    crown,
  };
}

/** Clone a base material for per-part dim/highlight control. */
export function cloneForPart(
  base: THREE.MeshPhysicalMaterial,
): THREE.MeshPhysicalMaterial {
  const m = base.clone();
  m.userData.baseColor = m.color.clone();
  m.userData.baseEnv = m.envMapIntensity;
  m.userData.baseEmissiveIntensity = m.emissiveIntensity ?? 1;
  m.emissive = new THREE.Color("#c8a66a");
  m.emissiveIntensity = 0;
  return m;
}
