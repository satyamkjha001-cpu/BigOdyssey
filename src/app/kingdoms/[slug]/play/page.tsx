// The mini-game of a land, at /kingdoms/<slug>/play.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES } from "@/content/games";
import LastTrain from "@/features/play/LastTrain";
import ShieldTower from "@/features/play/ShieldTower";

const SCREENS: Record<string, () => React.ReactNode> = { "stack-fortress": ShieldTower, "queue-city": LastTrain };
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => Object.keys(GAMES).map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${GAMES[(await params).slug]?.name ?? "Not found"} | Big Odyssey` };
}
export default async function Page({ params }: Props) {
  const { slug } = await params, Screen = SCREENS[slug];
  if (!GAMES[slug] || !Screen) notFound();
  return <Screen />;
}
