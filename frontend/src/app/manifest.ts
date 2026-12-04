import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "AHUI — Өрхийн ухаалаг туслах",
    short_name: "AHUI",
    description:
      "Өрхийн хэрэглээ, нөөц, худалдан авалт, төсвийн AI туслах.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8f5ee",
    theme_color: "#293d34",
    lang: "mn",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}