import { notFound } from "next/navigation";
import { CasePage } from "@/components/site";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/content/metadata";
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
