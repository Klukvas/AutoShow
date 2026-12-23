import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { getCatalogModel } from '@/lib/storefront/catalog-model';
import type { CatalogSearchParams } from '@/lib/storefront/catalog-query';
import { Catalog } from '@theme/catalog';
import { CatalogSkeleton } from './catalog-skeleton';

export const revalidate = 30;

interface CatalogPageProps {
  searchParams: Promise<CatalogSearchParams>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('catalog');
  return { title: t('title') };
}

async function CatalogResults({ searchParams }: CatalogPageProps) {
  const model = await getCatalogModel(await searchParams);
  return <Catalog model={model} />;
}

export default function CatalogPage({ searchParams }: CatalogPageProps) {
  // The skeleton lives here, not in a route-level loading.tsx: with one, production
  // builds alias the /cars prefetch entry onto every /cars?... URL and query-only
  // navigations (filter chips, sort, filter form) intermittently never commit.
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogResults searchParams={searchParams} />
    </Suspense>
  );
}
