import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "AUTOVAULT Automotive Parts",
    short_name: "AUTOVAULT",
    lang: "en-GH",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#101010",
    icons: [192, 512].map((size) => ({
      src: `/brand/home-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
