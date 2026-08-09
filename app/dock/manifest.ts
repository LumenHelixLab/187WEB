import type { MetadataRoute } from "next";

/**
 * 187DOCK PWA manifest — installable offline operator shell (Idea 1).
 * Scoped to the dock subtree so "Add to home screen" launches the dock,
 * not the marketing surface. Relative paths resolve against the route.
 */
export default function DockManifest(): MetadataRoute.Manifest {
  return {
    name: "187DOCK — Local Operator Shell",
    short_name: "187DOCK",
    description:
      "Local web operator dock for 187WEB: Inter-agent Relay Channel (IRC), agents, compile stream, Academy, and HITL review. Works online and offline.",
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#080808",
    icons: [
      {
        src: "/images/187web_badge_icon.png",
        sizes: "any",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/187web_badge_icon.png",
        sizes: "any",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
