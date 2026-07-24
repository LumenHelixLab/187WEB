import type { MotionRegistryEntry } from "./motion-registry";

/**
 * Maps every one of the 207 raw registry entries to a real, mechanism-
 * appropriate preview "engine" plus the specific parameters that make its
 * card distinct from every other member of that engine family. This is the
 * data-driven alternative to hand-authoring 207 bespoke components: ~37
 * engines cover every mechanism family actually present in the registry
 * (see the `logic` field), and each entry gets its own extracted params
 * (property, direction, count, color, text) rather than a shared default —
 * so two `hover-micro` cards render two different buttons doing two
 * different things, not the same button twice.
 *
 * `assignEngine` is a priority-ordered keyword matcher over `logic` (same
 * discipline as the earlier 26-technique collapse); `deriveParams` extracts
 * real specifics from that same text so captions and visuals stay faithful
 * to what each entry actually describes.
 */

export type EngineKey =
  // text
  | "text-split-reveal"
  | "text-scramble"
  | "text-carousel"
  | "variable-font"
  | "gravity-text"
  // transitions
  | "crossfade"
  | "slide-swap"
  | "clip-wipe"
  | "pixel-dissolve"
  | "stroke-draw"
  // counters / progress
  | "counter-tween"
  | "progress-track"
  // canvas / particles
  | "particle-emit"
  | "noise-canvas"
  | "proximity-grid"
  // scroll family
  | "scroll-parallax"
  | "scroll-pin-stack"
  | "scroll-spy"
  | "scroll-snap"
  | "scroll-direction"
  | "scroll-theme-swap"
  | "scroll-path-follow"
  | "scroll-frame-sequence"
  | "scroll-smooth-lib"
  | "scroll-depth-loop"
  // drag
  | "drag-inertia-grid"
  | "drag-deck-swipe"
  // 3d
  | "carousel-3d"
  // cursor / hover
  | "cursor-follow"
  | "hover-micro"
  // layout
  | "flip-layout"
  | "masonry-static"
  // media / widgets
  | "media-player"
  | "data-widget"
  | "glass-static"
  // reuse / webgl
  | "direct-reuse"
  | "webgl-canvas-approx";

export interface EngineParams {
  label?: string;
  property?: string;
  direction?: "left" | "right" | "up" | "down" | "radial" | "diagonal" | "cw" | "ccw";
  color?: string;
  color2?: string;
  count?: number;
  text?: string;
  mode?: string;
  reuse?: string;
}

export interface RegistryDescriptor {
  entry: MotionRegistryEntry;
  engine: EngineKey;
  params: EngineParams;
}

/** Hand-curated overrides for entries the keyword matcher would missort. */
const ENGINE_OVERRIDES: Record<number, EngineKey> = {
  199: "webgl-canvas-approx", // morphsphere
  204: "webgl-canvas-approx", // sketchline
  206: "webgl-canvas-approx", // noiseterrain
  37: "scroll-depth-loop", // globe3d (Mapbox globe, scroll-adjacent)
  95: "scroll-depth-loop", // globeaccel
  24: "scroll-depth-loop", // orbittiles
  17: "scroll-depth-loop", // depthtiles
  1: "data-widget", // locator (Mapbox store finder)
  176: "particle-emit", // confetti — gravity-text's regex over-eagerly matches "Physics2DPlugin...gravity"
  19: "data-widget", // datepicker — a calendar widget, not a slide transition
  86: "media-player", // swiperset — "Swiper" the library, not a "swipe" gesture
};

type Rule = { test: RegExp; engine: EngineKey };

const RULES: Rule[] = [
  // text family — check before generic transition rules
  { test: /SplitText|split into <?span|split.{0,12}char|split.{0,12}word|split.{0,12}line/i, engine: "text-split-reveal" },
  { test: /scramble/i, engine: "text-scramble" },
  { test: /word array|rotating word|word.{0,10}carousel|infinite wrapping type|clone text nodes/i, engine: "text-carousel" },
  { test: /variable font|--wght/i, engine: "variable-font" },
  { test: /Physics2DPlugin.{0,30}(gravity|fall)|falling text/i, engine: "gravity-text" },

  // counters / progress
  { test: /odometer|innerText|displaycount|getFullYear|toLocaleTimeString|countdown|numloader/i, engine: "counter-tween" },
  { test: /progress.?(bar|num)|scaleX from 0|back-?to-?top|sticksteps|progressnav/i, engine: "progress-track" },

  // particles / canvas
  { test: /confetti|snowfall|emoji.{0,10}rain|matter\.?js|falling particle/i, engine: "particle-emit" },
  { test: /offscreen canvas|noise|refraction|pixel displacement|drawing canvas|mousemove draws/i, engine: "noise-canvas" },
  { test: /proximity|distance to mouse|pixelgrid|appledock|distance.{0,10}clamp/i, engine: "proximity-grid" },

  // scroll family (before generic hover/drag rules, since many mention Draggable too)
  { test: /pin(ned)?.{0,20}ScrollTrigger|ScrollTrigger.{0,20}pin|pin wrapper|pinSpacing|sticky.{0,15}(feat|title|steps)/i, engine: "scroll-pin-stack" },
  { test: /scroll-?spy|\bTOC\b|table of contents|h2\/h3/i, engine: "scroll-spy" },
  { test: /scrollsnap|onEnter.{0,20}toggleActions|snap to (card|section)/i, engine: "scroll-snap" },
  { test: /scroll direction|scrollY|dirmarq|scrolldir/i, engine: "scroll-direction" },
  { test: /section.?theme|active section.{0,20}(color|theme)/i, engine: "scroll-theme-swap" },
  { test: /MotionPathPlugin|stroke-dashoffset.{0,20}(draw|scrub)|path follower/i, engine: "scroll-path-follow" },
  { test: /frame-?sequence|currentFrame|preload \d+ frames|videoscroll|currentTime/i, engine: "scroll-frame-sequence" },
  { test: /locomotive|Lenis|scrollerProxy/i, engine: "scroll-smooth-lib" },
  { test: /ScrollTrigger|scrub|parallax|data-speed|yPercent|xPercent/i, engine: "scroll-parallax" },

  // drag
  { test: /Draggable.{0,30}(rotation)|InertiaPlugin.{0,20}snap.{0,20}(rotat|carousel)/i, engine: "carousel-3d" },
  { test: /Draggable|inertia|fling|drag-to-reveal|flick/i, engine: "drag-deck-swipe" },
  { test: /gsap\.utils\.wrap.{0,40}(x|y|both axes)|infinite.{0,10}(grid|drag)|masonry.{0,15}drag/i, engine: "drag-inertia-grid" },

  // clip / pixel / stroke transitions
  { test: /pixelat|pixel-?grid wave|pixel disintegration/i, engine: "pixel-dissolve" },
  { test: /clip-path|clipPath|backface-visibility|shutter|fan-?out|curtain|as a mask|path as mask/i, engine: "clip-wipe" },
  { test: /DrawSVGPlugin|drawSVG|stroke-dash|SVG path drawing|underline/i, engine: "stroke-draw" },
  { test: /cross-?fade|opacity:?\s*1.?.?0|fade between images|autocycle/i, engine: "crossfade" },
  { test: /\bslid(e|es|ing)?\b|x:-?100%|translateX.{0,10}(100|-100)|side-?by-?side/i, engine: "slide-swap" },

  // flip / masonry
  { test: /Flip\.getState|Flip\.from|GSAP Flip/i, engine: "flip-layout" },
  { test: /masonry|break-inside/i, engine: "masonry-static" },

  // cursor / hover
  { test: /cursor|magnetic|quickTo.{0,20}(x|y)|mousemove.{0,20}(rotate|translate|trail)/i, engine: "cursor-follow" },
  { test: /hover|elastic\.out|back\.out|tilt|bounce|skewX|hamburger|burger|expirebadge/i, engine: "hover-micro" },

  // media
  { test: /HLS\.js|Vimeo Player|Howl instance|lottie\.loadAnimation|video controls|Swiper|Flickity|showreel/i, engine: "media-player" },

  // static
  { test: /backdrop-filter.{0,20}blur.{0,20}no GSAP|glassmorph/i, engine: "glass-static" },

  // widgets (broad catch-all before generic fallback)
  { test: /checkbox|accordion|:target|tabs|tooltip|modal|validat|filter|calendar|timetable|copy.{0,10}(email|clipboard)|share|qr|dark.?mode|List\.js|copyright|title.{0,10}visibilitychange/i, engine: "data-widget" },
];

/**
 * Commands with a real, already-built, previously-verified component
 * elsewhere on the site — see components/registry/DirectReuse.tsx. Checked
 * before the keyword rules so a perfect match always wins.
 */
const DIRECT_REUSE_COMMANDS = new Set([
  "/187howler", "/187colorwaveaudio", "/187willemloader", "/187logoload", "/187mascotface",
  "/187minigame", "/187centernav", "/187shaderwipe", "/187volumefog", "/187holointeract",
  "/187radial3d", "/187cylcarousel", "/187cube3d", "/187tornado3d", "/187perspective3d",
  "/187physicscascade", "/187gridvisual", "/187pixelgrid", "/187pointcloudocean", "/187fiberorb",
  "/187radialtxt", "/187bigtypo", "/187rotatetext", "/187loopselector", "/187skeleton",
  "/187readtime", "/187scrrambletxt", "/187scrambletri", "/187gravitytxt", "/187randunderline",
  "/187underline", "/187varfont", "/187charstagger", "/187textcursor", "/187cursormarq",
  "/187fittext", "/187fullnav", "/187gradwave", "/187welcomewords", "/187maskreveal",
  "/187titlewipe", "/187highlighter", "/187scrollhighlight",
]);

export function assignEngine(entry: MotionRegistryEntry): EngineKey {
  if (DIRECT_REUSE_COMMANDS.has(entry.command)) return "direct-reuse";
  const override = ENGINE_OVERRIDES[entry.id];
  if (override) return override;
  const haystack = `${entry.logic} ${entry.name} ${entry.command}`;
  for (const rule of RULES) {
    if (rule.test.test(haystack)) return rule.engine;
  }
  return "data-widget";
}

const DIRECTION_WORDS: Array<[RegExp, EngineParams["direction"]]> = [
  [/\bleft\b/i, "left"],
  [/\bright\b/i, "right"],
  [/\bup\b|\btop\b|-y:-|y:-\d/i, "up"],
  [/\bdown\b|\bbottom\b/i, "down"],
  [/radial|circular|orbit/i, "radial"],
  [/diagonal|skew/i, "diagonal"],
  [/counter-?rotate|ccw/i, "ccw"],
  [/rotate:?\s*360|clockwise|\bcw\b/i, "cw"],
];

function extractDirection(logic: string): EngineParams["direction"] | undefined {
  for (const [re, dir] of DIRECTION_WORDS) if (re.test(logic)) return dir;
  return undefined;
}

function extractProperty(logic: string): string | undefined {
  const props = [
    "scaleY", "scaleX", "rotateY", "rotateX", "rotate", "clip-path", "clipPath",
    "opacity", "translateX", "translateY", "background-position", "backgroundPosition",
    "stroke-dashoffset", "filter", "font-weight", "width", "height", "x", "y", "scale",
  ];
  for (const p of props) {
    if (logic.includes(p)) return p;
  }
  return undefined;
}

function extractCount(logic: string): number | undefined {
  const m = logic.match(/\b(\d{1,3})\b/);
  if (!m) return undefined;
  const n = Number(m[1]);
  if (n < 2 || n > 999) return undefined;
  return n;
}

const OWNER_ACCENTS: Record<string, string> = {
  "187gsap": "#85c918",
  "187type": "#f472b6",
  "187model": "#22d3ee",
  "187scroll": "#a78bfa",
  "187audio": "#f87171",
  "187viz": "#2dd4bf",
  "187hero": "#39FF14",
};

export function deriveParams(entry: MotionRegistryEntry, engine: EngineKey): EngineParams {
  const color = OWNER_ACCENTS[entry.owner] ?? "#85c918";
  const params: EngineParams = {
    label: entry.name,
    color,
    property: extractProperty(entry.logic),
    direction: extractDirection(entry.logic),
    count: extractCount(entry.logic),
  };
  if (engine === "direct-reuse") params.reuse = entry.command;
  return params;
}

export function buildRegistryDescriptors(entries: MotionRegistryEntry[]): RegistryDescriptor[] {
  return entries.map((entry) => {
    const engine = assignEngine(entry);
    return { entry, engine, params: deriveParams(entry, engine) };
  });
}

export const ENGINE_LABELS: Record<EngineKey, string> = {
  "text-split-reveal": "Text split reveal",
  "text-scramble": "Text scramble",
  "text-carousel": "Text carousel",
  "variable-font": "Variable font",
  "gravity-text": "Gravity text",
  crossfade: "Crossfade",
  "slide-swap": "Slide swap",
  "clip-wipe": "Clip-path wipe",
  "pixel-dissolve": "Pixel dissolve",
  "stroke-draw": "Stroke draw",
  "counter-tween": "Counter tween",
  "progress-track": "Progress track",
  "particle-emit": "Particle emitter",
  "noise-canvas": "Canvas noise",
  "proximity-grid": "Proximity grid",
  "scroll-parallax": "Scroll parallax",
  "scroll-pin-stack": "Scroll pin/stack",
  "scroll-spy": "Scroll spy",
  "scroll-snap": "Scroll snap",
  "scroll-direction": "Scroll direction",
  "scroll-theme-swap": "Scroll theme swap",
  "scroll-path-follow": "Scroll path follow",
  "scroll-frame-sequence": "Scroll frame sequence",
  "scroll-smooth-lib": "Smooth-scroll engine",
  "scroll-depth-loop": "Depth/orbit loop",
  "drag-inertia-grid": "Draggable inertia grid",
  "drag-deck-swipe": "Draggable deck",
  "carousel-3d": "3D carousel",
  "cursor-follow": "Cursor follow",
  "hover-micro": "Hover micro-interaction",
  "flip-layout": "GSAP Flip layout",
  "masonry-static": "Masonry grid",
  "media-player": "Media player",
  "data-widget": "UI widget",
  "glass-static": "Glass surface",
  "direct-reuse": "Live lab demo",
  "webgl-canvas-approx": "WebGL (canvas approximation)",
};
