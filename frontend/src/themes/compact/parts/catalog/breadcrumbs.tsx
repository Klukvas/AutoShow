import Link from 'next/link';
import { useTranslations } from 'next-intl';

const crumbLink =
  'focus-ring inline-flex min-h-11 items-center rounded-sm text-ink-2 underline-offset-4 hover:text-ink hover:underline';

/** Home › Catalogue › current page, for pages that sit under the catalogue. */
export function CatalogBreadcrumbs({ current }: { current: string }) {
  const t = useTranslations('listing');
  const tc = useTranslations('compact.catalog');
  return (
    <nav aria-label={tc('breadcrumbLabel')} className="compact-frame text-sub">
      <ol className="flex flex-wrap items-center gap-x-2">
        <li>
          <Link href="/" className={crumbLink}>
            {t('breadcrumbHome')}
          </Link>
        </li>
        <li aria-hidden className="text-ink-3">/</li>
        <li>
          <Link href="/cars" className={crumbLink}>
            {t('breadcrumbCatalog')}
          </Link>
        </li>
        <li aria-hidden className="text-ink-3">/</li>
        <li aria-current="page" className="min-w-0 text-ink">
          {current}
        </li>
      </ol>
    </nav>
  );
}
