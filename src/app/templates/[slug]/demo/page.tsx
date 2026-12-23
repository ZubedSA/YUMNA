import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplateDemoViewer } from "@/components/catalog/template-demo-viewer";
import { getTemplateBySlug } from "@/modules/catalog/repository";
import { getTemplateSchemaBySlug } from "@/modules/templates/repository";

interface TemplateDemoPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}

export async function generateMetadata({
  params,
}: TemplateDemoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = await getTemplateBySlug(slug);
  if (!template) return { title: "Demo Template Tidak Ditemukan" };

  return {
    title: `Demo Sinematik ${template.name}`,
    description: `Pratinjau interaktif sinematik template undangan digital ${template.name} dari YUMNA.`,
  };
}

export default async function TemplateDemoPage({
  params,
  searchParams,
}: TemplateDemoPageProps) {
  const [{ slug }, { to }] = await Promise.all([params, searchParams]);
  const [template, schema] = await Promise.all([
    getTemplateBySlug(slug),
    getTemplateSchemaBySlug(slug),
  ]);

  if (!template || !schema) {
    notFound();
  }

  const guestName = to && to.trim().length > 0 ? to.trim() : "Subaidi";

  return (
    <TemplateDemoViewer
      template={template}
      schema={schema}
      guestName={guestName}
    />
  );
}
