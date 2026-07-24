"use client";

import type { ComponentType } from "react";
import { HowlerPlayer, ColorwaveAudio } from "@/components/audio-lab/demos";
import {
  SplashLoader,
  LogoMorph,
  FaceTracker,
  MiniGame,
  CenterNav,
  ShaderWipe,
  VolumeFog,
  HoloDeconstruct,
} from "@/components/hero-lab/demos";
import { RadialCarousel, CylCarousel, CubeFlip, Tornado, TiltCard, PhysicsCascade } from "@/components/model-lab/demos";
import { ColumnVisualizer, PixelGrid, PointCloud, FiberOrbs } from "@/components/viz-lab/demos";
import { CircularText, BigTypo, RotateText, LoopSelector, SkeletonText, ReadTime } from "@/components/type-lab/kinetic";
import {
  Scramble,
  ScrambleTri,
  GravityText,
  SquiggleUnderline,
  ScaleUnderline,
  VarFont,
  CharStagger,
  TextCursor,
  CursorMarquee,
  FitText,
  FullNav,
} from "@/components/type-lab/interactive";
import { GradWave, Welcome, MaskReveal, TitleWipe, Highlighter, ScrollHighlight } from "@/components/type-lab/reveal";

/**
 * 43 of the 207 registry entries already have a real, live, previously
 * verified demo component elsewhere in the site (hero/model/viz/audio/type
 * labs) — same `/187<command>`, same mechanism. Render those directly
 * instead of re-deriving a generic preview; nothing beats the real thing.
 */
export const DIRECT_REUSE: Record<string, ComponentType> = {
  "/187howler": HowlerPlayer,
  "/187colorwaveaudio": ColorwaveAudio,
  "/187willemloader": SplashLoader,
  "/187logoload": LogoMorph,
  "/187mascotface": FaceTracker,
  "/187minigame": MiniGame,
  "/187centernav": CenterNav,
  "/187shaderwipe": ShaderWipe,
  "/187volumefog": VolumeFog,
  "/187holointeract": HoloDeconstruct,
  "/187radial3d": RadialCarousel,
  "/187cylcarousel": CylCarousel,
  "/187cube3d": CubeFlip,
  "/187tornado3d": Tornado,
  "/187perspective3d": TiltCard,
  "/187physicscascade": PhysicsCascade,
  "/187gridvisual": ColumnVisualizer,
  "/187pixelgrid": PixelGrid,
  "/187pointcloudocean": PointCloud,
  "/187fiberorb": FiberOrbs,
  "/187radialtxt": CircularText,
  "/187bigtypo": BigTypo,
  "/187rotatetext": RotateText,
  "/187loopselector": LoopSelector,
  "/187skeleton": SkeletonText,
  "/187readtime": ReadTime,
  "/187scrrambletxt": Scramble,
  "/187scrambletri": ScrambleTri,
  "/187gravitytxt": GravityText,
  "/187randunderline": SquiggleUnderline,
  "/187underline": ScaleUnderline,
  "/187varfont": VarFont,
  "/187charstagger": CharStagger,
  "/187textcursor": TextCursor,
  "/187cursormarq": CursorMarquee,
  "/187fittext": FitText,
  "/187fullnav": FullNav,
  "/187gradwave": GradWave,
  "/187welcomewords": Welcome,
  "/187maskreveal": MaskReveal,
  "/187titlewipe": TitleWipe,
  "/187highlighter": Highlighter,
  "/187scrollhighlight": ScrollHighlight,
};
