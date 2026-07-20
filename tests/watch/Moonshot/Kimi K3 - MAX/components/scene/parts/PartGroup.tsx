"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type * as THREE from "three";
import { store } from "@/lib/store";

/**
 * Wrapper for an individually addressable watch component. Registers itself
 * as a named anchor so the frame loop can drive explosion offsets and the
 * annotation layer can project screen positions from it. The frame loop owns
 * this group's `position`; children carry their modeled (assembled) layout.
 */
export function PartGroup({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null!);

  useEffect(() => {
    store.anchors.set(id, ref.current);
    return () => {
      store.anchors.delete(id);
    };
  }, [id]);

  return (
    <group ref={ref} userData={{ partId: id }}>
      {children}
    </group>
  );
}
