/**
 * Procedural canvas textures — every surface map is generated locally, so the
 * experience ships zero external assets and works offline. All generators are
 * deterministic (seeded PRNG) and cached.
 */
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return [c, c.getContext("2d")!];
}

function toTexture(
  canvas: HTMLCanvasElement,
  srgb: boolean,
  repeat = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.anisotropy = 8;
  return tex;
}

/* ------------------------------------------------------------------ */
/* Dial — charcoal with radial sunburst, minute track, print           */
/* ------------------------------------------------------------------ */

export function dialTexture(): THREE.CanvasTexture {
  const key = "dial";
  if (cache.has(key)) return cache.get(key)!;
  const S = 1024;
  const [c, g] = makeCanvas(S);
  const rnd = mulberry32(7);
  const cx = S / 2;

  // base
  g.fillStyle = "#131211";
  g.fillRect(0, 0, S, S);

  // radial sunburst: many faint conic strokes
  g.save();
  g.translate(cx, cx);
  for (let i = 0; i < 1440; i++) {
    const a = (i / 1440) * Math.PI * 2;
    const light = rnd() * 0.5 + 0.15;
    g.strokeStyle = `rgba(${58 + light * 40}, ${56 + light * 38}, ${
      50 + light * 34
    }, ${0.05 + rnd() * 0.06})`;
    g.lineWidth = 1 + rnd() * 1.6;
    g.beginPath();
    g.moveTo(Math.cos(a) * S * 0.06, Math.sin(a) * S * 0.06);
    g.lineTo(Math.cos(a) * S * 0.5, Math.sin(a) * S * 0.5);
    g.stroke();
  }
  g.restore();

  // soft vignette toward the edge
  const vg = g.createRadialGradient(cx, cx, S * 0.18, cx, cx, S * 0.5);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.42)");
  g.fillStyle = vg;
  g.fillRect(0, 0, S, S);

  // minute track
  g.save();
  g.translate(cx, cx);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    g.strokeStyle = major
      ? "rgba(226, 201, 143, 0.95)"
      : "rgba(244, 240, 232, 0.5)";
    g.lineWidth = major ? 3 : 1.4;
    const r0 = S * 0.435;
    const r1 = S * (major ? 0.462 : 0.455);
    g.beginPath();
    g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    g.stroke();
  }
  g.restore();

  // brand print
  g.fillStyle = "rgba(244, 240, 232, 0.92)";
  g.textAlign = "center";
  g.font = `600 ${S * 0.036}px Georgia, 'Times New Roman', serif`;
  const spaced = (s: string, sp: string) => s.split("").join(sp);
  g.fillText(spaced("AURELIS", "  "), cx, S * 0.335);
  g.fillStyle = "rgba(244, 240, 232, 0.55)";
  g.font = `${S * 0.017}px Georgia, serif`;
  g.fillText(spaced("CHRONOGRAPHE No 01", " "), cx, S * 0.372);
  g.fillStyle = "rgba(226, 201, 143, 0.75)";
  g.font = `${S * 0.015}px Georgia, serif`;
  g.fillText(spaced("CALIBRE A01 · 28'800 A/h", " "), cx, S * 0.665);

  const tex = toTexture(c, true);
  cache.set(key, tex);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Sub-dial — recessed snailed counter                                 */
/* ------------------------------------------------------------------ */

export function subdialTexture(kind: "chrono" | "seconds"): THREE.CanvasTexture {
  const key = `subdial-${kind}`;
  if (cache.has(key)) return cache.get(key)!;
  const S = 256;
  const [c, g] = makeCanvas(S);
  const cx = S / 2;
  const top = kind === "chrono" ? "30" : "60";
  const bottom = kind === "chrono" ? "60" : "30";
  const ticks = kind === "chrono" ? 30 : 60;

  g.fillStyle = "#0f0e0d";
  g.fillRect(0, 0, S, S);

  // concentric snailing
  for (let r = 6; r < S * 0.52; r += 3.2) {
    g.strokeStyle = `rgba(90, 86, 78, ${0.1 + (r % 9) * 0.012})`;
    g.lineWidth = 1.1;
    g.beginPath();
    g.arc(cx, cx, r, 0, Math.PI * 2);
    g.stroke();
  }

  // edge shade for recessed look
  const vg = g.createRadialGradient(cx, cx, S * 0.28, cx, cx, S * 0.5);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.55)");
  g.fillStyle = vg;
  g.fillRect(0, 0, S, S);

  // ticks + numerals
  g.save();
  g.translate(cx, cx);
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * Math.PI * 2 - Math.PI / 2;
    const major = i % 5 === 0;
    g.strokeStyle = major
      ? "rgba(244, 240, 232, 0.85)"
      : "rgba(244, 240, 232, 0.4)";
    g.lineWidth = major ? 2.4 : 1;
    g.beginPath();
    g.moveTo(Math.cos(a) * S * 0.36, Math.sin(a) * S * 0.36);
    g.lineTo(Math.cos(a) * S * (major ? 0.43 : 0.41), Math.sin(a) * S * (major ? 0.43 : 0.41));
    g.stroke();
  }
  g.restore();
  g.fillStyle = "rgba(244, 240, 232, 0.8)";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `${S * 0.09}px Georgia, serif`;
  g.fillText(top, cx, S * 0.24);
  g.fillText(bottom, cx, S * 0.78);

  const tex = toTexture(c, true);
  cache.set(key, tex);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Geneva stripes for bridges / plate / rotor                          */
/* ------------------------------------------------------------------ */

export function genevaTexture(base = "#8f8d88", stripe = "#7b7974"): THREE.CanvasTexture {
  const key = `geneva-${base}`;
  if (cache.has(key)) return cache.get(key)!;
  const S = 512;
  const [c, g] = makeCanvas(S);
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);

  const stripeW = S / 7;
  for (let i = -2; i < 12; i++) {
    const grad = g.createLinearGradient(i * stripeW, 0, (i + 1) * stripeW, S * 0.28);
    grad.addColorStop(0, stripe);
    grad.addColorStop(0.5, base);
    grad.addColorStop(1, stripe);
    g.fillStyle = grad;
    g.globalAlpha = 0.55;
    g.fillRect(i * stripeW, 0, stripeW, S);
  }
  g.globalAlpha = 1;

  // engraved text
  g.fillStyle = "rgba(30, 28, 26, 0.55)";
  g.textAlign = "center";
  g.font = `600 ${S * 0.045}px Georgia, serif`;
  g.fillText("CALIBRE A01", S / 2, S * 0.62);
  g.font = `${S * 0.032}px Georgia, serif`;
  g.fillText("THIRTY-ONE (31) JEWELS", S / 2, S * 0.68);
  g.fillText("SWISS MADE", S / 2, S * 0.74);

  const tex = toTexture(c, true, true);
  cache.set(key, tex);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Leather — grain + edge stitching                                    */
/* ------------------------------------------------------------------ */

export function leatherTexture(): THREE.CanvasTexture {
  const key = "leather";
  if (cache.has(key)) return cache.get(key)!;
  const S = 512;
  const [c, g] = makeCanvas(S);
  const rnd = mulberry32(21);

  g.fillStyle = "#211712";
  g.fillRect(0, 0, S, S);

  // grain: soft mottling
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const r = rnd() * 2.2 + 0.4;
    g.fillStyle = rnd() > 0.5
      ? `rgba(58, 42, 30, ${0.05 + rnd() * 0.1})`
      : `rgba(12, 8, 6, ${0.05 + rnd() * 0.1})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // stitching near both long edges (canvas maps to strap length on Y)
  g.strokeStyle = "rgba(200, 166, 106, 0.8)";
  g.lineWidth = 2.4;
  g.setLineDash([9, 7]);
  for (const x of [S * 0.075, S * 0.925]) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, S);
    g.stroke();
  }
  g.setLineDash([]);

  const tex = toTexture(c, true);
  cache.set(key, tex);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Brushed-metal roughness variation                                   */
/* ------------------------------------------------------------------ */

export function brushedRoughness(): THREE.CanvasTexture {
  const key = "brushed";
  if (cache.has(key)) return cache.get(key)!;
  const S = 512;
  const [c, g] = makeCanvas(S);
  const rnd = mulberry32(4);
  g.fillStyle = "#6f6f6f";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const y = rnd() * S;
    const w = 40 + rnd() * (S - 40);
    const v = 96 + rnd() * 80;
    g.strokeStyle = `rgba(${v}, ${v}, ${v}, ${0.05 + rnd() * 0.1})`;
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(rnd() * 30, y);
    g.lineTo(w, y + (rnd() - 0.5) * 3);
    g.stroke();
  }
  const tex = toTexture(c, false, true);
  cache.set(key, tex);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Crown knurling bump                                                 */
/* ------------------------------------------------------------------ */

export function knurlBump(): THREE.CanvasTexture {
  const key = "knurl";
  if (cache.has(key)) return cache.get(key)!;
  const S = 256;
  const [c, g] = makeCanvas(S);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, S, S);
  const n = 28;
  for (let i = 0; i < n; i++) {
    const x0 = (i / n) * S;
    const grad = g.createLinearGradient(x0, 0, x0 + S / n, 0);
    grad.addColorStop(0, "#3a3a3a");
    grad.addColorStop(0.5, "#d8d8d8");
    grad.addColorStop(1, "#3a3a3a");
    g.fillStyle = grad;
    g.fillRect(x0, 0, S / n, S);
  }
  const tex = toTexture(c, false, true);
  tex.repeat.set(3, 1);
  cache.set(key, tex);
  return tex;
}

/* ------------------------------------------------------------------ */
/* Radial grain for the main plate (perlage)                           */
/* ------------------------------------------------------------------ */

export function perlageTexture(): THREE.CanvasTexture {
  const key = "perlage";
  if (cache.has(key)) return cache.get(key)!;
  const S = 512;
  const [c, g] = makeCanvas(S);
  g.fillStyle = "#93918c";
  g.fillRect(0, 0, S, S);
  const step = 26;
  for (let y = step / 2; y < S + step; y += step) {
    const rowOffset = (Math.round(y / step) % 2) * (step / 2);
    for (let x = step / 2 - step; x < S + step; x += step) {
      const cx = x + rowOffset;
      for (let r = step * 0.46; r > 2; r -= 2.6) {
        g.strokeStyle = `rgba(70, 68, 64, ${0.1 + (r % 7) * 0.008})`;
        g.lineWidth = 0.9;
        g.beginPath();
        g.arc(cx, y, r, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }
  const tex = toTexture(c, true, true);
  cache.set(key, tex);
  return tex;
}
