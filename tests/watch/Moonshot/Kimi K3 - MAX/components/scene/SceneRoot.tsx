"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { setDiscrete, store, type AnnEls } from "@/lib/store";
import { ANNOTATIONS, explodeAmount, PART_MAP, type AnnotationDef } from "@/lib/timeline";
import { Watch } from "./Watch";
import { CameraRig } from "./CameraRig";
import { Lighting } from "./Lighting";
import { Effects } from "./Effects";

/* ------------------------------------------------------------------ */
/* Annotation projection driver: 3D anchors -> DOM labels              */
/* ------------------------------------------------------------------ */

interface Placed {
  def: AnnotationDef;
  sx: number;
  sy: number;
  lx: number;
  ly: number;
  side: number;
  els: AnnEls;
}

function hideEls(els: AnnEls) {
  if (els.root.style.opacity !== "0") {
    els.root.style.opacity = "0";
    els.line.style.opacity = "0";
  }
}

function AnnotationDriver() {
  const world = useRef(new THREE.Vector3());
  const ndc = useRef(new THREE.Vector3());
  const nrm = useRef(new THREE.Vector3());
  const dir = useRef(new THREE.Vector3());
  const quat = useRef(new THREE.Quaternion());

  useFrame((state) => {
    const cam = state.camera;
    const W = state.size.width;
    const H = state.size.height;
    const beat = store.discrete.beat;
    const hiddenAll =
      store.discrete.explore || store.reducedMotion || !store.discrete.bootDone;

    const visible: Placed[] = [];

    for (const def of ANNOTATIONS) {
      const els = store.annEls.get(def.id);
      if (!els) continue;
      let ok = !hiddenAll && def.beats.includes(beat);

      if (ok) {
        const part = PART_MAP.get(def.partId)!;
        const amt = part.stage === 0 ? 1 : explodeAmount(store.smooth, part);
        ok = amt > 0.22;
      }

      if (ok) {
        const anchor = store.anchors.get(def.partId);
        if (!anchor) {
          ok = false;
        } else {
          world.current.set(def.local[0], def.local[1], def.local[2]);
          anchor.localToWorld(world.current);
          ndc.current.copy(world.current).project(cam);
          const sx = (ndc.current.x * 0.5 + 0.5) * W;
          const sy = (-ndc.current.y * 0.5 + 0.5) * H;
          const onScreen =
            ndc.current.z < 1 &&
            ndc.current.z > -1 &&
            sx > -60 &&
            sx < W + 60 &&
            sy > -60 &&
            sy < H + 60;
          anchor.getWorldQuaternion(quat.current);
          nrm.current
            .set(def.normal[0], def.normal[1], def.normal[2])
            .applyQuaternion(quat.current);
          dir.current.copy(world.current).sub(cam.position).normalize();
          const facing = nrm.current.dot(dir.current) < -0.04;
          ok = onScreen && facing;
          if (ok) visible.push({ def, sx, sy, lx: 0, ly: 0, side: 1, els });
        }
      }
      if (!ok) hideEls(els);
    }

    // mobile: keep at most two labels per beat
    let laid = visible;
    if (store.isMobile && visible.length > 2) {
      laid = [];
      let count = 0;
      for (const v of visible) {
        if (count < 2) {
          laid.push(v);
          count++;
        } else hideEls(v.els);
      }
    }

    // collision-aware stacking per side
    const left: Placed[] = [];
    const right: Placed[] = [];
    for (const v of laid) (v.sx > W / 2 ? right : left).push(v);
    for (const [arr, side] of [
      [left, -1],
      [right, 1],
    ] as const) {
      arr.sort((a, b) => a.sy - b.sy);
      let prevY = 70;
      for (const v of arr) {
        v.side = side;
        v.ly = Math.max(v.sy - 8, prevY, 60);
        v.lx =
          side === 1
            ? Math.min(v.sx + 54, W - 210)
            : Math.max(v.sx - 54, 200);
        prevY = v.ly + 42;
      }
    }

    for (const v of laid) {
      const { els } = v;
      els.root.style.opacity = "1";
      els.dot.style.transform = `translate3d(${v.sx - 3}px, ${v.sy - 3}px, 0)`;
      els.label.style.transform =
        v.side === 1
          ? `translate3d(${v.lx}px, ${v.ly}px, 0)`
          : `translate3d(${v.lx}px, ${v.ly}px, 0) translateX(-100%)`;
      els.label.style.textAlign = v.side === 1 ? "left" : "right";
      const x2 = v.side === 1 ? v.lx - 12 : v.lx + 12;
      els.line.setAttribute(
        "points",
        `${v.sx},${v.sy} ${v.sx + v.side * 22},${v.sy} ${x2},${v.ly + 9}`,
      );
      els.line.style.opacity = "1";
    }
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Staged boot progress                                                */
/* ------------------------------------------------------------------ */

function Boot() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    let cancelled = false;
    store.boot = Math.max(store.boot, 0.35);
    const renderer = gl as THREE.WebGLRenderer & {
      compileAsync?: (
        scene: THREE.Scene,
        camera: THREE.Camera,
      ) => Promise<THREE.Scene>;
    };
    const compile = renderer.compileAsync
      ? renderer.compileAsync(scene, camera)
      : Promise.resolve(scene);
    Promise.resolve(compile)
      .catch(() => scene)
      .then(() => {
        if (cancelled) return;
        store.boot = 0.85;
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (cancelled) return;
            store.boot = 1;
            setTimeout(() => setDiscrete({ bootDone: true }), 200);
          }),
        );
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera]);

  return null;
}

/* ------------------------------------------------------------------ */

export default function SceneRoot() {
  const shadows = store.quality !== "low";
  return (
    <>
      <CameraRig />
      <Lighting />
      <Watch />
      {shadows && (
        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.62}
          scale={9}
          blur={2.6}
          far={3.8}
          resolution={512}
          color="#000000"
        />
      )}
      <AnnotationDriver />
      <Boot />
      <Effects />
    </>
  );
}
