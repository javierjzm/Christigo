import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Christigo", short_name: "Christigo", lang: "es", start_url: "/", display: "browser",
    background_color: "#ffffff", theme_color: "#ffffff",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
