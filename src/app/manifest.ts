import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#4a3831",
    icons: [
      { src: "/brand-icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
