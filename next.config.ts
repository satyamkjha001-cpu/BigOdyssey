// Settings for Next.js, the framework that serves the game.
import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // The dev badge covers the game's bottom-left button.
  devIndicators: false,
};
export default config;
