// The frame around every page: fonts, title and browser colours.
import type { Metadata, Viewport } from "next";
import { Jersey_15, Zilla_Slab } from "next/font/google";
import "./globals.css";

/** Pixel lettering for titles, numbers and the game scenes. */
const title = Jersey_15({ weight: "400", subsets: ["latin"], variable: "--font-title-face" });
const body = Zilla_Slab({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-body-face" });

export const metadata: Metadata = {
  title: "Big Odyssey",
  description: "Learn data structures and algorithms on a treasure hunt through sixteen lands.",
};
export const viewport: Viewport = { themeColor: "#172033" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${title.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
