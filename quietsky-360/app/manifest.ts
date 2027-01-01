import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "QuietSky 360",
    short_name: "QuietSky",
    description: "Xem mức ồn quanh sân bay Long Thành và cách cho nhà bớt ồn.",
    lang: "vi",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Lịch bay", url: "/lich-bay" },
      { name: "Gửi phản ánh", url: "/phan-anh" },
    ],
  };
}
