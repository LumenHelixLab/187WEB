import { useEffect, useRef, useState } from "react";
import type { MotionRegistryEntry } from "@/lib/motion-registry";
import type { EngineParams } from "@/lib/registry-engines";

export interface EngineProps {
  entry: MotionRegistryEntry;
  params: EngineParams;
}

/** Flips a boolean every `ms` while `active`; holds at `false` when reduced-motion or out of view. */
export function useAutoToggle(ms: number, active: boolean) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active) {
      setOn(false);
      return;
    }
    const id = setInterval(() => setOn((v) => !v), ms);
    return () => clearInterval(id);
  }, [ms, active]);
  return on;
}

/** Continuous 0->1->0 progress ramp, standing in for a real scroll/pointer-driven progress value. */
export function useAutoProgress(periodMs: number, active: boolean) {
  const [p, setP] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (!active) {
      setP(0);
      return;
    }
    const start = performance.now();
    const loop = (t: number) => {
      const elapsed = (t - start) % periodMs;
      const tri = elapsed / periodMs < 0.5 ? (elapsed / periodMs) * 2 : 2 - (elapsed / periodMs) * 2;
      setP(tri);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [periodMs, active]);
  return p;
}
