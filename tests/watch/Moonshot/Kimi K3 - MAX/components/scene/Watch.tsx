"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { setDiscrete, store } from "@/lib/store";
import {
  beatAt,
  clamp01,
  dimAmount,
  explodeAmount,
  partOffset,
  PART_MAP,
  PARTS,
  samplePose,
} from "@/lib/timeline";
import { createMaterials, partMaterials, type MatMap } from "@/lib/materials";
import { CaseParts } from "./parts/CaseParts";
import { DialParts, type HandRefs } from "./parts/DialParts";
import { MovementParts, type MovementRefs } from "./parts/MovementParts";
import { StrapParts } from "./parts/StrapParts";

const TAU = Math.PI * 2;
const ESCAPE_STEP = TAU / 15;

/** Parts that stay bright during the escapement beat. */
const FOCUS_PARTS = new Set(["escapement", "balance"]);

export function Watch() {
  const rootRef = useRef<THREE.Group>(null!);
  const tRef = useRef(0);
  const highlight = useRef(new Map<THREE.Material, number>());
  const lastHover = useRef<string | null>(null);
  const lastSelected = useRef<string | null>(null);

  const mats: MatMap = useMemo(() => createMaterials(store.quality), []);

  const handRefs: HandRefs = {
    hour: useRef<THREE.Group>(null),
    minute: useRef<THREE.Group>(null),
    chrono: useRef<THREE.Group>(null),
    smallSeconds: useRef<THREE.Group>(null),
    chronoMinutes: useRef<THREE.Group>(null),
  };
  const moveRefs: MovementRefs = {
    center: useRef<THREE.Group>(null),
    third: useRef<THREE.Group>(null),
    fourth: useRef<THREE.Group>(null),
    barrel: useRef<THREE.Group>(null),
    escape: useRef<THREE.Group>(null),
    pallet: useRef<THREE.Group>(null),
    balanceOsc: useRef<THREE.Group>(null),
    hairspring: useRef<THREE.Group>(null),
    rotor: useRef<THREE.Group>(null),
  };

  /* ------------------------------------------------------------ */
  /* Picking (hover / select) — active in exploded views + explore */
  /* ------------------------------------------------------------ */
  const pickingEnabled = () =>
    store.discrete.explore || (store.smooth > 0.46 && store.smooth < 0.86);

  const partFromEvent = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    let o: THREE.Object3D | null = e.intersections[0]?.object ?? null;
    while (o) {
      const id = o.userData?.partId as string | undefined;
      if (id) return id;
      o = o.parent;
    }
    return null;
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!pickingEnabled()) return;
    const id = partFromEvent(e);
    if (id !== store.hovered) {
      store.hovered = id;
      (e.nativeEvent.target as HTMLElement).style.cursor = id
        ? "pointer"
        : "auto";
    }
  };

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!pickingEnabled()) return;
    const id = partFromEvent(e);
    if (id) {
      e.stopPropagation();
      setDiscrete({ selected: id });
    }
  };

  /* ------------------------------------------------------------ */
  /* Frame loop                                                    */
  /* ------------------------------------------------------------ */
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    /* --- scroll progress (pure from layout each frame) --- */
    const el = store.sectionEl;
    if (el && !store.reducedMotion) {
      const r = el.getBoundingClientRect();
      const vh = state.size.height;
      store.progress = clamp01(-r.top / Math.max(r.height - vh, 1));
    } else if (store.reducedMotion) {
      store.progress = 0;
    }
    store.smooth = THREE.MathUtils.damp(store.smooth, store.progress, 14, dt);
    if (Math.abs(store.smooth - store.progress) < 0.0004)
      store.smooth = store.progress;
    const p = store.smooth;

    /* --- explore blend --- */
    const exploreTarget = store.discrete.explore ? 1 : 0;
    store.exploreBlend = THREE.MathUtils.damp(
      store.exploreBlend,
      exploreTarget,
      3.2,
      dt,
    );
    const blend = store.exploreBlend;

    /* --- beat publication (discrete, rare) --- */
    const beat = beatAt(p);
    if (beat !== store.discrete.beat) setDiscrete({ beat });

    /* --- whole-watch pose + pointer parallax --- */
    const pose = samplePose(p);
    let rx = pose.rx;
    let ry = pose.ry;
    if (blend > 0.001) {
      rx = THREE.MathUtils.lerp(rx, 1.04, blend);
      ry = THREE.MathUtils.lerp(ry, -0.34, blend);
    }
    const allowParallax =
      !store.reducedMotion &&
      !store.discrete.explore &&
      (beat === 0 || beat === 6);
    const px = allowParallax ? store.pointer.x : 0;
    const py = allowParallax ? store.pointer.y : 0;
    rootRef.current.rotation.set(
      rx + py * 0.045,
      ry + px * 0.07,
      0,
    );

    /* --- explosion offsets --- */
    for (const def of PARTS) {
      const g = store.anchors.get(def.id);
      if (!g) continue;
      const o = partOffset(p, def);
      if (blend > 0.001) {
        o[0] = THREE.MathUtils.lerp(o[0], def.offset[0], blend);
        o[1] = THREE.MathUtils.lerp(o[1], def.offset[1], blend);
        o[2] = THREE.MathUtils.lerp(o[2], def.offset[2], blend);
      }
      g.position.set(o[0], o[1], o[2]);
    }

    /* --- living movement --- */
    if (!store.reducedMotion) tRef.current += dt;
    const t = tRef.current;
    const beat4 = TAU * 4 * t; // 4 Hz balance

    if (moveRefs.balanceOsc.current)
      moveRefs.balanceOsc.current.rotation.y = 2.45 * Math.sin(beat4);
    if (moveRefs.hairspring.current) {
      const s = 1 + 0.05 * Math.sin(beat4 + Math.PI / 2);
      moveRefs.hairspring.current.scale.set(s, 1, s);
    }
    if (moveRefs.pallet.current)
      moveRefs.pallet.current.rotation.y =
        0.13 * Math.tanh(Math.sin(beat4) * 4.5);
    if (moveRefs.escape.current) {
      const beats = t * 8;
      const idx = Math.floor(beats);
      const frac = beats - idx;
      const advance = Math.min(frac * 5, 1);
      const recoil = Math.sin(advance * Math.PI) * 0.018;
      moveRefs.escape.current.rotation.y = -(
        ESCAPE_STEP * (idx + advance) -
        recoil
      );
    }
    if (moveRefs.center.current) moveRefs.center.current.rotation.y = 0.06 * t;
    if (moveRefs.third.current) moveRefs.third.current.rotation.y = -0.079 * t;
    if (moveRefs.fourth.current) moveRefs.fourth.current.rotation.y = 0.084 * t;
    if (moveRefs.barrel.current) moveRefs.barrel.current.rotation.y = -0.02 * t;
    if (moveRefs.rotor.current)
      moveRefs.rotor.current.rotation.y =
        0.5 * Math.sin(0.35 * t) + 0.2 * Math.sin(0.13 * t + 1.2);

    if (handRefs.chrono.current)
      handRefs.chrono.current.rotation.y = -TAU * ((t % 60) / 60);
    if (handRefs.smallSeconds.current)
      handRefs.smallSeconds.current.rotation.y = -TAU * ((t % 60) / 60);
    if (handRefs.chronoMinutes.current)
      handRefs.chronoMinutes.current.rotation.y = -TAU * ((t % 1800) / 1800);

    /* --- escapement-beat dimming --- */
    const dim = dimAmount(p) * (1 - blend);
    if (dim > 0.001 || highlight.current.size > 0 || dimAmount(p) !== 0) {
      for (const [id, list] of partMaterials) {
        const f = FOCUS_PARTS.has(id) ? 0 : dim;
        for (const m of list) {
          const mp = m as THREE.MeshPhysicalMaterial;
          const baseEnv = (mp.userData.baseEnv as number) ?? 1;
          mp.envMapIntensity = baseEnv * (1 - 0.72 * f);
          const baseColor = mp.userData.baseColor as THREE.Color | undefined;
          if (baseColor)
            mp.color.copy(baseColor).multiplyScalar(1 - 0.58 * f);
        }
      }
    }

    /* --- hover / selection highlight --- */
    const hovered = store.hovered;
    const selected = store.discrete.selected;
    if (hovered !== lastHover.current || selected !== lastSelected.current) {
      if (lastHover.current && lastHover.current !== hovered) {
        for (const m of partMaterials.get(lastHover.current) ?? [])
          highlight.current.set(m, 0);
      }
      if (lastSelected.current && lastSelected.current !== selected) {
        for (const m of partMaterials.get(lastSelected.current) ?? [])
          highlight.current.set(m, 0);
      }
      if (hovered)
        for (const m of partMaterials.get(hovered) ?? [])
          highlight.current.set(m, 0.2);
      if (selected)
        for (const m of partMaterials.get(selected) ?? [])
          highlight.current.set(m, 0.34);
      lastHover.current = hovered;
      lastSelected.current = selected;
    }
    for (const [m, target] of highlight.current) {
      const mp = m as THREE.MeshPhysicalMaterial;
      const next = THREE.MathUtils.damp(mp.emissiveIntensity, target, 10, dt);
      mp.emissiveIntensity = next;
      if (target === 0 && next < 0.005) {
        mp.emissiveIntensity = 0;
        highlight.current.delete(m);
      }
    }
  });

  return (
    <group
      ref={rootRef}
      onPointerMove={onPointerMove}
      onClick={onClick}
      onPointerLeave={() => {
        store.hovered = null;
      }}
    >
      <StrapParts mats={mats} />
      <CaseParts mats={mats} />
      <MovementParts mats={mats} refs={moveRefs} />
      <DialParts mats={mats} refs={handRefs} />
    </group>
  );
}
