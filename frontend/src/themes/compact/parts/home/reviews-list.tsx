import { useTranslations } from 'next-intl';
import type { PublicReview } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { SectionHeader } from '../ui/section-header';
import { pageContainer } from '../ui/styles';

const MAX_REVIEWS = 6;
const MAX_RATING = 5;

/** Customer reviews as quotations; the caller renders it only when reviews are enabled. */
export function ReviewsList({ reviews }: { reviews: readonly PublicReview[] }) {
  const t = useTranslations('home');
  const tCompact = useTranslations('compact.home');
  if (reviews.length === 0) return null;
  return (
    <section aria-labelledby="compact-reviews-title" className={cn(pageContainer, 'pt-16 md:pt-20')}>
      <SectionHeader title={t('reviewsTitle')} titleId="compact-reviews-title" />
      <ul className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.slice(0, MAX_REVIEWS).map((review) => {
          const rating = Math.max(1, Math.min(MAX_RATING, review.rating));
          return (
            <li key={review.id} className="min-w-0 border-t border-ink pt-5 max-md:[&:nth-child(n+3)]:hidden">
              <figure>
                <p className="text-lot-gold" role="img" aria-label={tCompact('rating', { rating, max: MAX_RATING })}>
                  <span aria-hidden>{'★'.repeat(rating)}</span>
                  <span aria-hidden className="text-line-strong">
                    {'★'.repeat(MAX_RATING - rating)}
                  </span>
                </p>
                <blockquote className="mt-3 font-heading text-[1.1875rem] leading-relaxed text-ink">
                  “{review.text}”
                </blockquote>
                <figcaption className="mt-4 text-sub font-semibold text-ink-2">
                  {review.authorName}
                  {review.city && <span className="font-normal"> · {review.city}</span>}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
