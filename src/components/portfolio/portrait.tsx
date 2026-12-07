"use client";

import { useEffect, useRef, useState } from "react";
import { A } from "./data";

const PHOTO_MS = 3600; // 1.6s entrance + 2s of photo

/** Hero portrait: shows the photo for 2s, then fades into the live ASCII render (preloaded meanwhile). */
export function PortraitTransition({ className = "" }: { className?: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [ascii, setAscii] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timeUp = false;
    let loaded = false;
    const go = () => {
      if (timeUp && loaded) setAscii(true);
    };
    const timer = window.setTimeout(() => {
      timeUp = true;
      go();
    }, PHOTO_MS);
    frame.onload = () => {
      loaded = true;
      go();
    };
    const lite = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    frame.src = `/ascii-3d-portrait-v6/index.html?embed=1${lite ? "&lite=1" : ""}`;
    return () => {
      window.clearTimeout(timer);
      frame.onload = null;
    };
  }, []);

  return (
    <section aria-label="Retrato interactivo de Isauro" className={`portrait-transition ${ascii ? "is-ascii" : ""} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="portrait-transition__photo" src={`${A}isauro-portrait.webp`} alt="Retrato de Isauro" width={1183} height={1329} fetchPriority="high" />
      <iframe ref={frameRef} className="portrait-transition__ascii" title="Retrato ASCII 3D" tabIndex={-1} aria-hidden={!ascii} />
      <div className="portrait-transition__sweep" aria-hidden />
      {["tl", "tr", "bl", "br"].map((c) => (<span key={c} aria-hidden className={`portrait-transition__corner portrait-transition__corner--${c}`} />))}
    </section>
  );
}

const RAMP = " .:-=+*#%@";
const MASS = " .,:;irsXA253hMHGS#9B&@";
const EDGE = " ._-=/|><[]{}()tfjrxn";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function glyphFor(tone: number, grad: number, ex: number, ey: number, x: number, y: number, t: number) {
  const wa = Math.sin(t * 2.9 + x * 0.27 + y * 0.19);
  const wb = Math.sin(t * 4.4 - x * 0.13 + y * 0.31);
  const dyn = clamp(tone + wa * 0.075 + wb * 0.03, 0, 1);
  if (grad > 0.22) {
    const orient = Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? "/" : "\\") : ey > 0 ? "_" : "|";
    return grad > 0.3 ? orient : EDGE[clamp(Math.round(dyn * (EDGE.length - 1)), 1, EDGE.length - 1)];
  }
  const ramp = dyn > 0.48 || grad > 0.07 ? MASS : RAMP;
  let idx = clamp(Math.round(Math.pow(dyn, 0.84) * (ramp.length - 1)), 1, ramp.length - 1);
  if (dyn > 0.34) {
    const flick = Math.sin(t * 6.2 + x * 0.41 - y * 0.29);
    if (flick > 0.84) idx = clamp(idx + 1, 1, ramp.length - 1);
    else if (flick < -0.84) idx = clamp(idx - 1, 1, ramp.length - 1);
  }
  return ramp[idx];
}

/** Animated ASCII rendering of a photo (glyph flow like the hero portrait, no original photo shown). Only the active slide animates. */
export function AsciiStill({ src, alt, className = "", active = true, focus = [0.5, 0.5], zoom = 1, tint = false, bright = 1.35 }: { src: string; alt: string; className?: string; active?: boolean; focus?: readonly [number, number]; zoom?: number; tint?: boolean; bright?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let raf = 0;
    let cancelled = false;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const W = 844, H = 876, fs = 15;
      const cw = fs * 0.7, ch = fs * 1.04;
      const cols = Math.ceil(W / cw), rows = Math.ceil(H / ch);
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d", { alpha: false });
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!ctx || !octx) return;
      const sc = Math.max(cols / img.width, rows / img.height) * zoom;
      const dw = img.width * sc, dh = img.height * sc;
      const ox = clamp(cols / 2 - focus[0] * dw, cols - dw, 0), oy = clamp(rows / 2 - focus[1] * dh, rows - dh, 0);
      octx.drawImage(img, ox, oy, dw, dh);
      const d = octx.getImageData(0, 0, cols, rows).data;
      const n = cols * rows;
      const lum = new Float32Array(n);
      for (let i = 0; i < n; i++) lum[i] = (d[i * 4] * 0.2126 + d[i * 4 + 1] * 0.7152 + d[i * 4 + 2] * 0.0722) / 255;
      // Precompute static per-cell data; deliberately dim and soft so faces stay anonymous.
      const cell: { x: number; y: number; tone: number; grad: number; ex: number; ey: number; col: string; a: number }[] = [];
      for (let y = 1; y < rows - 1; y++) {
        for (let x = 1; x < cols - 1; x++) {
          const i = y * cols + x;
          const l = lum[i];
          if (l < 0.09) continue;
          const ex = lum[i + 1] - lum[i - 1], ey = lum[i + cols] - lum[i - cols];
          const grad = clamp((Math.abs(ex) + Math.abs(ey)) * 0.8, 0, 0.46);
          let r = clamp(255 * Math.pow(d[i * 4] / 255, 0.85) * bright, 0, 255);
          let g = clamp(255 * Math.pow(d[i * 4 + 1] / 255, 0.85) * bright, 0, 255);
          let b = clamp(255 * Math.pow(d[i * 4 + 2] / 255, 0.85) * bright, 0, 255);
          const cool = tint ? 0.42 * (1 - l) + (grad > 0.3 ? 0.4 : 0) : 0;
          r += (70 - r) * cool;
          g += (112 - g) * cool;
          b += (235 - b) * cool;
          cell.push({ x, y, tone: clamp(l + grad * 0.3, 0.02, 1), grad, ex, ey, col: `rgb(${r | 0},${g | 0},${b | 0})`, a: clamp((0.3 + l * 0.55) * (bright > 1 ? 1.3 : 1), 0.3, bright > 1 ? 1 : 0.85) });
        }
      }
      const bg = ctx.createRadialGradient(W / 2, H * 0.43, 0, W / 2, H * 0.43, H * 0.78);
      bg.addColorStop(0, "#11151a");
      bg.addColorStop(0.43, "#070809");
      bg.addColorStop(1, "#020202");
      const draw = (t: number) => {
        ctx.globalAlpha = 1;
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
        ctx.font = `700 ${fs}px "Courier New", Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const c of cell) {
          const flow = Math.sin(t * 2.25 + c.x * 0.17 + c.y * 0.11) * 0.055 + Math.sin(t * 3.85 - c.y * 0.24 + c.x * 0.14) * 0.035;
          const glyph = glyphFor(clamp(c.tone + flow, 0.02, 1), c.grad, c.ex, c.ey, c.x, c.y, t);
          ctx.globalAlpha = c.a;
          ctx.fillStyle = c.col;
          ctx.fillText(glyph, (c.x + 0.5) * cw, (c.y + 0.54) * ch);
        }
      };
      draw(0);
      if (reduce) return;
      let last = 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (!visible || !activeRef.current || now - last < 40) return;
        last = now;
        draw(now / 1000);
      };
      raf = requestAnimationFrame(loop);
    };
    img.src = src;
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, zoom, tint, bright, focus[0], focus[1]]);
  return <canvas ref={ref} role="img" aria-label={alt} className={className} />;
}
