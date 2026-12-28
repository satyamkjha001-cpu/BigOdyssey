// The mini-game of a land, at /kingdoms/<slug>/play.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES } from "@/content/games";
import ShieldTower from "@/features/play/ShieldTower";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => Object.keys(GAMES).map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${GAMES[(await params).slug]?.name ?? "Not found"} | Big Odyssey` };
}
export default async function Page({ params }: Props) {
  if (!GAMES[(await params).slug]) notFound();
  return <ShieldTower />;
}
