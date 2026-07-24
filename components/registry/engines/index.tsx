import type { ComponentType } from "react";
import type { EngineKey } from "@/lib/registry-engines";
import { DIRECT_REUSE } from "@/components/registry/DirectReuse";
import type { EngineProps } from "./types";
import {
  CrossfadeEngine,
  SlideSwapEngine,
  ClipWipeEngine,
  PixelDissolveEngine,
  StrokeDrawEngine,
  GlassStaticEngine,
} from "./transitions";
import {
  ScrollParallaxEngine,
  ScrollPinStackEngine,
  ScrollSpyEngine,
  ScrollSnapEngine,
  ScrollDirectionEngine,
  ScrollThemeSwapEngine,
  ScrollPathFollowEngine,
  ScrollFrameSequenceEngine,
  ScrollSmoothLibEngine,
  ScrollDepthLoopEngine,
  ProgressTrackEngine,
  FlipLayoutEngine,
  MasonryStaticEngine,
} from "./scroll";
import { DragDeckSwipeEngine, CursorFollowEngine, HoverMicroEngine, ProximityGridEngine } from "./interactive";
import { ParticleEmitEngine, NoiseCanvasEngine, WebglCanvasApproxEngine } from "./canvas";
import { CounterTweenEngine, MediaPlayerEngine, DataWidgetEngine } from "./misc";

/** Renders a direct-reuse entry's real component (props-free — the labs' own demos are self-contained). */
function DirectReuseEngine({ params }: EngineProps) {
  const Reused = params.reuse ? DIRECT_REUSE[params.reuse] : undefined;
  if (!Reused) return null;
  return <Reused />;
}

export const ENGINE_COMPONENTS: Partial<Record<EngineKey, ComponentType<EngineProps>>> = {
  "text-split-reveal": DirectReuseEngine,
  "text-scramble": DirectReuseEngine,
  "text-carousel": DirectReuseEngine,
  "variable-font": DirectReuseEngine,
  "gravity-text": DirectReuseEngine,
  crossfade: CrossfadeEngine,
  "slide-swap": SlideSwapEngine,
  "clip-wipe": ClipWipeEngine,
  "pixel-dissolve": PixelDissolveEngine,
  "stroke-draw": StrokeDrawEngine,
  "counter-tween": CounterTweenEngine,
  "progress-track": ProgressTrackEngine,
  "particle-emit": ParticleEmitEngine,
  "noise-canvas": NoiseCanvasEngine,
  "proximity-grid": ProximityGridEngine,
  "scroll-parallax": ScrollParallaxEngine,
  "scroll-pin-stack": ScrollPinStackEngine,
  "scroll-spy": ScrollSpyEngine,
  "scroll-snap": ScrollSnapEngine,
  "scroll-direction": ScrollDirectionEngine,
  "scroll-theme-swap": ScrollThemeSwapEngine,
  "scroll-path-follow": ScrollPathFollowEngine,
  "scroll-frame-sequence": ScrollFrameSequenceEngine,
  "scroll-smooth-lib": ScrollSmoothLibEngine,
  "scroll-depth-loop": ScrollDepthLoopEngine,
  "drag-inertia-grid": DragDeckSwipeEngine,
  "drag-deck-swipe": DragDeckSwipeEngine,
  "carousel-3d": DirectReuseEngine,
  "cursor-follow": CursorFollowEngine,
  "hover-micro": HoverMicroEngine,
  "flip-layout": FlipLayoutEngine,
  "masonry-static": MasonryStaticEngine,
  "media-player": MediaPlayerEngine,
  "data-widget": DataWidgetEngine,
  "glass-static": GlassStaticEngine,
  "direct-reuse": DirectReuseEngine,
  "webgl-canvas-approx": WebglCanvasApproxEngine,
};
