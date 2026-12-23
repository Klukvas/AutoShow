import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCollectionModel, getCollectionPreset } from '@/lib/storefront/collection-model';
import { Collection } from '@theme/collection';

interface PageProps {
  params: Promise<{ key: string }>;
}

// No generateStaticParams: the locale comes from a cookie (src/i18n/request.ts), so the page
// is dynamic. Declaring static params made Next treat it as ISR, and a build made while the
// API was down left every /collections/[key] failing with DYNAMIC_SERVER_USAGE at runtime.
// Data stays cached through the fetch layer (publicApi revalidate 300).
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { key } = await params;
  const preset = await getCollectionPreset(key);
  if (!preset) return {};
  return {
    title: preset.titleUk,
    description: preset.descriptionUk ?? undefined,
    alternates: { canonical: `/collections/${preset.key}` },
  };
}

/** Curated SEO landing: a filter preset with its own copy and URL. */
export default async function CollectionPage({ params }: PageProps) {
  const { key } = await params;
  const model = await getCollectionModel(key);
  if (!model) notFound();

  return <Collection model={model} />;
}
