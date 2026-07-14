import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MCSE Study Hub",
    short_name: "MCSE Hub",
    description:
      "Interactive study platform for the National University (Bangladesh) Master of CSE program — works offline.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8faf8",
    theme_color: "#2d5a41",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
