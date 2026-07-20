import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { experience } from "@/lib/experience";
import { hoverWindow } from "./timeline";
import { getMaterials } from "./materials";
import { partRegistry } from "./registry";

/**
 * Hover highlighting and selection. Highlighting swaps mesh materials for
 * pre-cloned emissive variants (no shared-material mutation, no per-frame
 * cost). Interaction is active only in explore mode or during the full
 * exploded view window of the scroll story.
 */

function interactive(): boolean {
  const s = experience.state;
  return s.mode === "explore" || hoverWindow(s.displayProgress);
}

function setHighlight(id: string, on: boolean) {
  const entry = partRegistry.get(id);
  if (!entry) return;
  const { highlights } = getMaterials();
  entry.group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (on) {
      const variant = highlights.get(mesh.material as THREE.Material);
      if (variant) {
        mesh.userData.baseMaterial = mesh.material;
        mesh.material = variant;
      }
    } else if (mesh.userData.baseMaterial) {
      mesh.material = mesh.userData.baseMaterial;
      delete mesh.userData.baseMaterial;
    }
  });
}

/** Keep visual highlight in sync with hovered + selected ids. */
let litIds = new Set<string>();
export function syncHighlights() {
  const s = experience.state;
  const next = new Set<string>();
  if (s.hovered) next.add(s.hovered);
  if (s.selected) next.add(s.selected);
  litIds.forEach((id) => {
    if (!next.has(id)) setHighlight(id, false);
  });
  next.forEach((id) => {
    if (!litIds.has(id)) setHighlight(id, true);
  });
  litIds = next;
}

export function partHandlers(id: string) {
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (!interactive()) return;
      e.stopPropagation();
      experience.setHovered(id);
      syncHighlights();
      document.body.style.cursor = "pointer";
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      if (experience.state.hovered !== id) return;
      e.stopPropagation();
      experience.setHovered(null);
      syncHighlights();
      document.body.style.cursor = "";
    },
    onClick: (e: ThreeEvent<MouseEvent>) => {
      if (!interactive()) return;
      e.stopPropagation();
      experience.setSelected(experience.state.selected === id ? null : id);
      syncHighlights();
    },
  };
}

/** Called from React when selection changes outside the canvas (keyboard). */
export function applySelection(id: string | null) {
  experience.setSelected(id);
  syncHighlights();
}
