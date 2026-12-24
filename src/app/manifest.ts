import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WedLedger — Wedding Finance & Documents",
    short_name: "WedLedger",
    description: "Manage wedding vendors, bookings, payments, expenses and private documents.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#faf9fc",
    theme_color: "#7658c8",
    orientation: "any",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
