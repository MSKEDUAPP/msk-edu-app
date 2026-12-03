import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WonderQuest",
    short_name: "WonderQuest",
    description:
      "Maths, English, and Science practice themed around what primary kids love.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FFF6EA",
    theme_color: "#FF6A3D",
    lang: "en-AU",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
