// One land, at /kingdoms/<slug>. Every land is built ahead of time.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import KingdomPage from "@/features/land/KingdomPage";
import { KINGDOMS, findKingdom } from "@/content/curriculum";

type Props = { params: Promise<{ slug: string }> };
/** The addresses to build ahead of time. */
export const generateStaticParams = () => KINGDOMS.map(({ slug }) => ({ slug }));
/** The title shown on the browser tab. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${findKingdom((await params).slug)?.name ?? "Not found"} | Big Odyssey` };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!findKingdom(slug)) notFound();
  return <KingdomPage slug={slug} />;
}
