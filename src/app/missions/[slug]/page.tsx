import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MissionPage from "@/components/mission/MissionPage";
import { findMission } from "@/game/world/curriculum";
import { MISSIONS, findContent } from "@/game/world/missions";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => MISSIONS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${findMission((await params).slug)?.name ?? "Not found"} | Big Odyssey` };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!findContent(slug)) notFound();
  return <MissionPage key={slug} slug={slug} />;
}
