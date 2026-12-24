import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Faithly", short_name: "Faithly", lang: "es", start_url: "/hoy", display: "standalone",
    background_color: "#d3dfdb", theme_color: "#d3dfdb",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
