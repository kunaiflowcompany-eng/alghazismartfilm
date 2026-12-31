import type { MetadataRoute } from "next";

/** Lets a phone add the site to its home screen, opening full screen like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Al Ghazi Smart Film",
    short_name: "Al Ghazi",
    start_url: "/",
    display: "standalone",
    background_color: "#111315",
    theme_color: "#111315",
    icons: [{ src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  };
}
