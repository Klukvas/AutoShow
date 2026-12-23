'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { MediaPicture } from '@/components/ui/media-picture';
import type { PublicMedia } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { CarPhoto, orderedImages } from '../card/car-photo';

const MAIN_SIZES = '(min-width: 1024px) 66vw, 100vw';

/**
 * The car's photos: a large main photo with previous/next, a counter and a thumbnail
 * strip that scrolls inside itself. Arrow keys page through while focus is in the
 * gallery. Each photo keeps its own alt text and AI-edit disclosure.
 */
export function Gallery({ media, title }: { media: readonly PublicMedia[]; title: string }) {
  const t = useTranslations('listing');
  const tCompact = useTranslations('compact.listing');
  const photos = orderedImages(media);
  const [index, setIndex] = useState(0);
  const count = photos.length;
  const current = photos[index];
  const altOf = (position: number) => photos[position]?.alt || `${title} — ${t('galleryCounter', { index: position + 1, total: count })}`;
  const go = (next: number) => setIndex((next + count) % count);

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (count < 2) return;
    if (event.key === 'ArrowRight') go(index + 1);
    else if (event.key === 'ArrowLeft') go(index - 1);
    else return;
    event.preventDefault();
  };

  return (
    <section aria-roledescription="carousel" aria-label={tCompact('photosLabel', { title })} onKeyDown={onKeyDown} className="min-w-0">
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
        <CarPhoto key={current?.id ?? 'none'} media={current} alt={current ? altOf(index) : title} sizes={MAIN_SIZES} priority />
        {count > 1 && (
          <>
            <StepButton label={t('galleryPrev')} side="left" onClick={() => go(index - 1)} />
            <StepButton label={t('galleryNext')} side="right" onClick={() => go(index + 1)} />
            <p aria-live="polite" className="tabular absolute bottom-2 right-2 z-10 rounded-chip bg-surface/95 px-2 py-1 text-[0.75rem] font-semibold text-ink">
              {t('galleryCounter', { index: index + 1, total: count })}
            </p>
          </>
        )}
      </div>
      {count > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {photos.map((photo, position) => (
            <li key={photo.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(position)}
                aria-label={t('galleryGoTo', { index: position + 1 })}
                aria-current={position === index ? 'true' : undefined}
                className={cn(
                  'focus-ring relative block h-16 w-24 overflow-hidden border-2 bg-surface-2 md:h-20 md:w-28',
                  position === index ? 'border-lot-gold' : 'border-transparent hover:border-line-hover',
                )}
              >
                <MediaPicture media={photo} alt="" fill sizes="112px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StepButton({ label, side, onClick }: { label: string; side: 'left' | 'right'; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'focus-ring absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-btn border border-line bg-surface/95 text-[1.125rem] text-ink hover:border-line-hover',
        side === 'left' ? 'left-2' : 'right-2',
      )}
    >
      <span aria-hidden>{side === 'left' ? '←' : '→'}</span>
    </button>
  );
}
