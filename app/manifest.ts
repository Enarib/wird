import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Wird, le zikr à plusieurs",
    short_name: "Wird",
    description: "Créez un zikr, partagez le lien et comptez ensemble. Sans compte.",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0b7a4b",
    icons: [
      { src: "/icones/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icones/512-pleine.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
