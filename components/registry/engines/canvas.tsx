"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { useCanvas2D, useInView, useReducedMotion } from "@/components/demo-lab/kit";
import { EngineCard } from "@/components/registry/EngineCard";
import type { EngineProps } from "./types";

type Particle = { x: number; y: number; vx: number; vy: number; size: number; hue: number; life: number };

function makeParticles(n: number, w: number, h: number, gravity: boolean): Particle[] {
  return Array.from({ length: n }, () => ({
    x: Math.random() * w,
    y: gravity ? -Math.random() * h : Math.random() * h,
    vx: (Math.random() - 0.5) * 30,
    vy: gravity ? 20 + Math.random() * 30 : (Math.random() - 0.5) * 20,
    size: 2 + Math.random() * 3,
    hue: Math.random() * 360,
    life: 1,
  }));
}

/** Real gravity-driven particle sim — snow, emoji rain, confetti, matter-fall. */
export function ParticleEmitEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const particles = useRef<Particle[]>([]);
  const last = useRef(0);
  const isEmoji = /emoji/i.test(entry.command);
  const isConfetti = /confetti/i.test(entry.command);

  const canvasRef = useCanvas2D(
    (ctx, t, w, h) => {
      if (particles.current.length === 0) particles.current = makeParticles(isConfetti ? 22 : 14, w, h, true);
      const dt = last.current ? t - last.current : 0.016;
      last.current = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 18 * dt;
        if (p.y > h + 10) {
          p.y = -10;
          p.x = Math.random() * w;
          p.vy = 20 + Math.random() * 20;
        }
        if (isEmoji) {
          ctx.font = `${p.size * 4}px sans-serif`;
          ctx.fillText("✦", p.x, p.y);
        } else {
          ctx.fillStyle = isConfetti ? `hsl(${p.hue} 80% 60%)` : (params.color ?? "#85c918");
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    inView && !reduced,
  );

  return (
    <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
      <div ref={ref} className="h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#0a0c14" }}>
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
    </EngineCard>
  );
}

/** Static grain, pointer-warp displacement, or literal cursor drawing — picked by command. */
export function NoiseCanvasEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const mouse = useRef({ x: 0.5, y: 0.5 });
  const isDraw = /drawcanvas/i.test(entry.command);
  const isRefract = /refract/i.test(entry.command);
  const strokes = useRef<Array<{ x: number; y: number }>>([]);

  const canvasRef = useCanvas2D(
    (ctx, t, w, h) => {
      if (isDraw) {
        ctx.fillStyle = "#0a0c14";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = params.color ?? "#85c918";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        strokes.current.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        return;
      }
      if (isRefract) {
        ctx.clearRect(0, 0, w, h);
        const cols = 10;
        const gx = w / cols;
        for (let i = 0; i < cols; i++) {
          const dx = (mouse.current.x * w - i * gx) / w;
          const warp = Math.max(0, 1 - Math.abs(dx) * 3) * 8;
          ctx.fillStyle = `rgba(255,255,255,${0.05 + warp / 60})`;
          ctx.fillRect(i * gx + warp, 0, gx - 2, h);
        }
        return;
      }
      // static grain
      ctx.clearRect(0, 0, w, h);
      const id = ctx.createImageData(w, h);
      for (let i = 0; i < id.data.length; i += 4) {
        const v = Math.random() * 60;
        id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
        id.data[i + 3] = 40;
      }
      ctx.putImageData(id, 0, 0);
    },
    inView && !reduced,
  );

  const onMove = (e: ReactPointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    mouse.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    if (isDraw) {
      strokes.current = [...strokes.current, { x: e.clientX - r.left, y: e.clientY - r.top }].slice(-40);
    }
  };
  const onLeave = () => {
    if (isDraw) strokes.current = [];
  };

  return (
    <EngineCard entry={entry} mode={isDraw ? "drag" : isRefract ? "hover" : "auto"} accent={params.color ?? "#85c918"}>
      <div ref={ref} className="h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#0a0c14" }} onPointerMove={onMove} onPointerLeave={onLeave}>
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
    </EngineCard>
  );
}

/** Canvas-2D honest stand-ins for the last real Three.js/shader mechanisms not already covered by a live lab demo. */
export function WebglCanvasApproxEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const mouse = useRef({ x: 0.5, y: 0.5 });
  const isMorph = /morphsphere/i.test(entry.command);
  const isSketch = /sketchline/i.test(entry.command);
  const trail = useRef<Array<{ x: number; y: number }>>([]);

  const canvasRef = useCanvas2D(
    (ctx, t, w, h) => {
      ctx.clearRect(0, 0, w, h);
      if (isMorph) {
        // a polygon morphs vertex count 3 -> 6 -> circle-ish, standing in for cube/sphere/torus morph targets
        const sides = 3 + Math.round(3 + Math.sin(t * 0.6) * 3);
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const a = (i / sides) * Math.PI * 2;
          const r = 16 + Math.sin(t + i) * 2;
          const x = w / 2 + Math.cos(a) * r;
          const y = h / 2 + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = params.color ?? "#a78bfa";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        return;
      }
      if (isSketch) {
        trail.current.push({ x: mouse.current.x * w, y: mouse.current.y * h });
        if (trail.current.length > 24) trail.current.shift();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        trail.current.forEach((pt, i) => {
          if (i === 0) return;
          const prev = trail.current[i - 1];
          ctx.strokeStyle = `color-mix(in srgb, ${params.color ?? "#85c918"} ${(i / trail.current.length) * 100}%, transparent)`;
          ctx.lineWidth = (i / trail.current.length) * 6;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        });
        return;
      }
      // noise terrain: layered sine "heightmap" wireframe
      const cols = 14;
      ctx.strokeStyle = `color-mix(in srgb, ${params.color ?? "#a78bfa"} 55%, transparent)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        const x = (i / cols) * w;
        const y = h / 2 + Math.sin(i * 0.8 + t) * 6 + Math.sin(i * 0.3 - t * 0.7) * 4;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    },
    inView && !reduced,
  );

  const onMove = (e: ReactPointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    mouse.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  return (
    <EngineCard entry={entry} mode={isSketch ? "drag" : "auto"} accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#0a0c14" }} onPointerMove={onMove}>
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
    </EngineCard>
  );
}
