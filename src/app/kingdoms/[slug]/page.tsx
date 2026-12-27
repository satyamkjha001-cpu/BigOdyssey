import type { Metadata } from "next";
import { notFound } from "next/navigation";
import KingdomPage from "@/components/KingdomPage";
import { KINGDOMS, findKingdom } from "@/game/world/curriculum";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => KINGDOMS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${findKingdom((await params).slug)?.name ?? "Not found"} | Big Odyssey` };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!findKingdom(slug)) notFound();
  return <KingdomPage slug={slug} />;
}
