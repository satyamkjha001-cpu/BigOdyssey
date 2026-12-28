// Settings for Next.js, the framework that serves the game.
import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // The dev badge covers the game's bottom-left button.
  devIndicators: false,
  // Browsers keep the pictures for a day. For a month after that they show the kept one at once and look for a newer one behind it.
  // Not while developing, where a redrawn picture must appear right away.
  headers: async () => (process.env.NODE_ENV === "production" ? [{ source: "/art/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] }] : []),
};
export default config;
