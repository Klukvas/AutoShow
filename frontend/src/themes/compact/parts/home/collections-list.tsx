import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { Collection } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { SectionHeader } from '../ui/section-header';
import { pageContainer } from '../ui/styles';

/** Curated collections as a ruled list of entry points into the catalogue. */
export function CollectionsList({ collections }: { collections: readonly Collection[] }) {
  const t = useTranslations('home');
  if (collections.length === 0) return null;
  return (
    <section aria-labelledby="compact-collections-title" className={cn(pageContainer, 'pt-16 md:pt-20')}>
      <SectionHeader title={t('collectionsTitle')} titleId="compact-collections-title" />
      <ul className="mt-6 gap-x-8 border-t border-line sm:columns-2 lg:columns-3">
        {collections.map((collection) => (
          <li key={collection.key} className="min-w-0 break-inside-avoid border-b border-line">
            <Link
              href={`/collections/${collection.key}`}
              className="focus-ring group flex h-full items-start justify-between gap-4 py-5 pr-4"
            >
              <span className="min-w-0">
                <span className="block font-heading text-[1.25rem] font-semibold text-ink group-hover:underline group-hover:decoration-lot-gold group-hover:underline-offset-4">
                  {collection.titleUk}
                </span>
                {collection.descriptionUk && (
                  <span className="mt-1 block text-body-md text-ink-2">{collection.descriptionUk}</span>
                )}
              </span>
              <span aria-hidden className="pt-1 text-lot-gold">
                ↗
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
