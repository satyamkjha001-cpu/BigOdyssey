// One mission, at /missions/<slug>. Only missions that are ready get a page.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MissionPage from "@/features/mission/MissionPage";
import { findMission } from "@/content/curriculum";
import { MISSIONS, findContent } from "@/content/missions";

type Props = { params: Promise<{ slug: string }> };
/** The addresses to build ahead of time. */
export const generateStaticParams = () => MISSIONS.map(({ slug }) => ({ slug }));
/** The title shown on the browser tab. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${findMission((await params).slug)?.name ?? "Not found"} | Big Odyssey` };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!findContent(slug)) notFound();
  return <MissionPage key={slug} slug={slug} />;
}
