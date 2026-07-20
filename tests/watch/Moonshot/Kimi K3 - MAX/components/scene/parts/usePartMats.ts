"use client";

import { useEffect, useMemo } from "react";
import type * as THREE from "three";
import {
  cloneForPart,
  registerPartMaterials,
  unregisterPartMaterials,
  type MatMap,
} from "@/lib/materials";

/**
 * Clone base materials for one part so the frame loop can dim/highlight that
 * part independently, and register them for the dim/highlight passes.
 */
export function usePartMats(
  id: string,
  base: MatMap,
  keys: (keyof MatMap)[],
): THREE.MeshPhysicalMaterial[] {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const keySig = keys.join("|");
  const mats = useMemo(
    () => keys.map((k) => cloneForPart(base[k])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [base, keySig],
  );
  useEffect(() => {
    registerPartMaterials(id, mats);
    return () => unregisterPartMaterials(id);
  }, [id, mats]);
  return mats;
}
