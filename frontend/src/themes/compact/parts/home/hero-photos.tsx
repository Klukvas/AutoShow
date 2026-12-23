import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import type { PublicListing } from '@/lib/api/types';
import { catalogLabel } from '@/lib/catalog-label';
import { cn } from '@/lib/cn';
import { CarPhoto, orderedImages } from '../card/car-photo';

const MAX_PHOTOS = 3;
const LARGE_SIZES = '(min-width: 1024px) 55vw, 100vw';
const SMALL_SIZES = '(min-width: 1024px) 27vw, 50vw';

/**
 * The featured car as a composition: one large photo over two small ones (three
 * photos), two side by side, or one. Photos are the cover first, then distinct images by
 * position; nothing assumes which angle a photo shows, so each keeps its own alt text.
 * On phones only the first photo is shown, under the finder.
 */
export function HeroPhotos({ listing }: { listing: PublicListing }) {
  const t = useTranslations('compact.home');
  const tListing = useTranslations('listing');
  const locale = useLocale();
  const photos = orderedImages(listing.media).slice(0, MAX_PHOTOS);
  const name = [catalogLabel(listing.make, locale), catalogLabel(listing.model, locale)].filter(Boolean).join(' ') || listing.title;
  const availability =
    listing.status === 'published'
      ? t('available')
      : tListing(listing.status === 'reserved' ? 'statusReserved' : 'statusSold');
  const altOf = (index: number) =>
    photos[index]?.alt || t('photoAlt', { title: listing.title, index: index + 1 });

  return (
    <figure className="min-w-0">
      <div className={cn('grid gap-3', photos.length > 1 && 'lg:grid-cols-2')}>
        {photos.length === 0 ? (
          <PhotoFrame className="aspect-[16/10] lg:col-span-2">
            <CarPhoto media={undefined} alt={listing.title} sizes={LARGE_SIZES} />
          </PhotoFrame>
        ) : (
          photos.map((photo, index) => {
            const isLarge = index === 0 && photos.length !== 2;
            return (
              <PhotoFrame
                key={photo.id}
                className={cn(
                  isLarge ? 'aspect-[16/10] lg:col-span-2' : 'aspect-[4/3]',
                  index > 0 && 'hidden lg:block',
                )}
              >
                <CarPhoto media={photo} alt={altOf(index)} sizes={isLarge ? LARGE_SIZES : SMALL_SIZES} priority={index === 0} />
              </PhotoFrame>
            );
          })
        )}
      </div>
      <figcaption className="mt-3 text-body-md">
        <Link href={`/cars/${listing.slug}`} className="focus-ring inline-flex flex-wrap items-baseline gap-x-2 rounded-chip text-ink hover:underline hover:decoration-lot-gold hover:underline-offset-4">
          <span className="font-semibold">{name}</span>
          <span aria-hidden className="text-ink-2">
            ·
          </span>
          <span className="text-ink-2">{availability}</span>
          <span aria-hidden className="text-lot-gold">
            →
          </span>
        </Link>
      </figcaption>
    </figure>
  );
}

function PhotoFrame({ className, children }: { className: string; children: React.ReactNode }) {
  return <div className={cn('relative overflow-hidden bg-surface-2', className)}>{children}</div>;
}
