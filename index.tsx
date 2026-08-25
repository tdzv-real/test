import { createFileRoute } from "@tanstack/react-router";
import { Desktop } from "@/components/os/Desktop";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "contour os — an animated topographic desktop" },
      {
        name: "description",
        content:
          "contour os is a browser desktop with a mouse-reactive topographic background, jelly windows, a search browser, settings and a game store.",
      },
      { property: "og:title", content: "contour os — an animated topographic desktop" },
      {
        property: "og:description",
        content:
          "A minimal web OS: living contour lines that bend around your cursor, blurred taskbar, jelly-physics windows.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Desktop,
});
