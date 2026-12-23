import Link from 'next/link';
import type { Branding } from '@/lib/api/types';
import { safeLogoUrl } from './logo-url';

/**
 * Dealer identity: the uploaded logo when its address is a valid http(s) URL, otherwise
 * the dealer's name as a serif wordmark in ink with a small terracotta full stop. The
 * logo is a plain image: its host need not be on the image optimizer's allow-list.
 */
export function BrandMark({ branding }: { branding: Branding | null }) {
  const displayName = branding?.displayName ?? 'AutoFlow';
  const logoUrl = safeLogoUrl(branding?.logoUrl);
  return (
    <Link href="/" aria-label={displayName} className="focus-ring inline-flex min-w-0 items-center rounded-chip">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- dealer logos come from any host
        <img src={logoUrl} alt="" width={140} height={32} className="h-8 w-auto min-w-0 max-w-[160px] object-contain" />
      ) : (
        <span aria-hidden className="truncate font-heading text-[1.5rem] font-semibold leading-none text-ink md:text-[1.75rem]">
          {displayName}
          <span className="text-lot-gold">.</span>
        </span>
      )}
    </Link>
  );
}
