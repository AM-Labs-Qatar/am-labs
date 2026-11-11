import { notFound } from "next/navigation";
import { CasePage } from "@/domains/marketing/ui/site";
import { projects } from "@/domains/marketing/content/projects";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}
export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return pageMetadata(
    "ar",
    `work/${slug}`,
    project.name,
    project.summary["ar"] || undefined,
  );
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return <CasePage locale="ar" project={project} />;
}
