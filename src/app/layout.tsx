import type { Metadata, Viewport } from "next";
import { Cinzel, Zilla_Slab } from "next/font/google";
import "./globals.css";

const title = Cinzel({ weight: "800", subsets: ["latin"], variable: "--font-title-face" });
const body = Zilla_Slab({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-body-face" });

export const metadata: Metadata = {
  title: "Big Odyssey",
  description: "Learn data structures and algorithms on a treasure hunt through sixteen lands.",
};
export const viewport: Viewport = { themeColor: "#2a1a10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${title.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
