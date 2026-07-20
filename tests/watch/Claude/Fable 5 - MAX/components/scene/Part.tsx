"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { registerPart } from "./registry";
import { partHandlers } from "./interaction";

/** Named, timeline-addressable group. Registers itself so the frame loop,
 *  camera rig and annotations can find it by id. */
export function Part({ id, position, rotation, selectable, children }: {
  id: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  selectable?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useEffect(() => registerPart(id, ref.current!), [id]);
  const handlers = selectable ? partHandlers(id) : undefined;
  return (
    <group ref={ref} name={id} position={position} rotation={rotation} {...handlers}>
      {children}
    </group>
  );
}
