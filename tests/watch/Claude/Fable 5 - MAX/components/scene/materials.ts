import * as THREE from "three";

/**
 * Shared material library. Every mesh in the watch references one of these
 * instances, keeping the total material count (and shader compilations) low.
 * Highlight variants are pre-cloned once so hover states swap references
 * instead of mutating shared materials.
 */

function radialBrushTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  const cx = size / 2;
  // Fine concentric rings read as radial dial brushing / sunray texture.
  for (let r = 8; r < size / 2; r += 1.6) {
    const v = 118 + Math.round(24 * Math.sin(r * 1.7) + 12 * Math.sin(r * 0.31));
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cx, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

function linearBrushTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#8a8a8a";
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 1) {
    const v = 120 + Math.round(26 * Math.sin(y * 2.1) + 14 * Math.sin(y * 0.7 + 2));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function leatherTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#7d7d7d";
  ctx.fillRect(0, 0, size, size);
  // Deterministic pseudo-noise (no Math.random → identical between loads).
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 5200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 2.1;
    const v = 96 + Math.round(rand() * 72);
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export interface MaterialLibrary {
  caseSteel: THREE.MeshStandardMaterial;
  polishedSteel: THREE.MeshStandardMaterial;
  movementSteel: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  dial: THREE.MeshStandardMaterial;
  dialRecess: THREE.MeshStandardMaterial;
  sapphire: THREE.MeshPhysicalMaterial;
  ruby: THREE.MeshPhysicalMaterial;
  leather: THREE.MeshStandardMaterial;
  leatherStitch: THREE.MeshStandardMaterial;
  blackPolish: THREE.MeshStandardMaterial;
  highlights: Map<THREE.Material, THREE.Material>;
  dispose(): void;
}

let library: MaterialLibrary | null = null;

export function getMaterials(): MaterialLibrary {
  if (library) return library;

  const linearBrush = linearBrushTexture();
  const radialBrush = radialBrushTexture();
  const leatherMap = leatherTexture();

  const caseSteel = new THREE.MeshStandardMaterial({
    color: "#c9c9c5",
    metalness: 1,
    roughness: 0.38,
    roughnessMap: linearBrush,
    envMapIntensity: 1.1,
  });
  const polishedSteel = new THREE.MeshStandardMaterial({
    color: "#d6d6d2",
    metalness: 1,
    roughness: 0.12,
    envMapIntensity: 1.4,
  });
  const movementSteel = new THREE.MeshStandardMaterial({
    color: "#c6c7c3",
    metalness: 1,
    roughness: 0.26,
    roughnessMap: linearBrush,
    envMapIntensity: 1.3,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: "#C8A66A",
    metalness: 1,
    roughness: 0.24,
    envMapIntensity: 1.25,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: "#c8b184",
    metalness: 1,
    roughness: 0.32,
    envMapIntensity: 1.0,
  });
  const dial = new THREE.MeshStandardMaterial({
    color: "#23211e",
    metalness: 0.55,
    roughness: 0.5,
    roughnessMap: radialBrush,
    envMapIntensity: 0.85,
  });
  const dialRecess = new THREE.MeshStandardMaterial({
    color: "#1a1815",
    metalness: 0.4,
    roughness: 0.62,
    roughnessMap: radialBrush,
    envMapIntensity: 0.7,
  });
  // Sapphire pairs transmission (true refraction on capable GPUs) with a
  // low opacity fallback so it always reads as clear glass — never as a
  // frosted disc on renderers with weak transmission support.
  const sapphire = new THREE.MeshPhysicalMaterial({
    color: "#eef2f4",
    metalness: 0,
    roughness: 0.02,
    transmission: 1,
    thickness: 0.22,
    ior: 1.77,
    envMapIntensity: 0.5,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const ruby = new THREE.MeshPhysicalMaterial({
    color: "#8E1D2C",
    metalness: 0,
    roughness: 0.08,
    transmission: 0.85,
    thickness: 0.35,
    ior: 1.76,
    envMapIntensity: 1.2,
    emissive: "#3d0a12",
    emissiveIntensity: 0.35,
  });
  const leather = new THREE.MeshStandardMaterial({
    color: "#241a14",
    metalness: 0,
    roughness: 0.82,
    roughnessMap: leatherMap,
    bumpMap: leatherMap,
    bumpScale: 0.012,
    envMapIntensity: 0.4,
  });
  const leatherStitch = new THREE.MeshStandardMaterial({
    color: "#8a7a5e",
    metalness: 0,
    roughness: 0.9,
  });
  const blackPolish = new THREE.MeshStandardMaterial({
    color: "#2c2c2e",
    metalness: 1,
    roughness: 0.16,
    envMapIntensity: 1.3,
  });

  // One highlight clone per base material — hover swaps references.
  const highlights = new Map<THREE.Material, THREE.Material>();
  for (const m of [caseSteel, polishedSteel, movementSteel, gold, brass, dial, blackPolish, leather]) {
    const h = m.clone();
    h.emissive = new THREE.Color("#C8A66A");
    h.emissiveIntensity = 0.28;
    highlights.set(m, h);
  }

  library = {
    caseSteel, polishedSteel, movementSteel, gold, brass, dial, dialRecess,
    sapphire, ruby, leather, leatherStitch, blackPolish, highlights,
    dispose() {
      [caseSteel, polishedSteel, movementSteel, gold, brass, dial, dialRecess,
        sapphire, ruby, leather, leatherStitch, blackPolish].forEach((m) => m.dispose());
      highlights.forEach((m) => m.dispose());
      linearBrush.dispose(); radialBrush.dispose(); leatherMap.dispose();
      library = null;
    },
  };
  return library;
}

/** Materials dimmed during the escapement focus beat (everything except the
 *  regulating organ, which keeps its own gold/steel brightness). */
export function applyEscapementDim(lib: MaterialLibrary, dim: number) {
  const k = 1 - dim * 0.78;
  lib.caseSteel.envMapIntensity = 1.1 * k;
  lib.polishedSteel.envMapIntensity = 1.4 * k;
  lib.movementSteel.envMapIntensity = 1.0 * k;
  lib.brass.envMapIntensity = 1.0 * k;
  lib.dial.envMapIntensity = 0.85 * k;
  lib.leather.envMapIntensity = 0.4 * k;
}
