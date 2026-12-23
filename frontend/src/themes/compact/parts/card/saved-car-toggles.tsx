'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { cn } from '@/lib/cn';
import { useCompare } from '@/lib/compare';
import { useFavorites } from '@/lib/favorites';

type ToggleVariant = 'icon' | 'labelled';

type SavedCarTogglesProps = Readonly<{
  slug: string;
  /** The car's title, so each button says which car it saves or compares. */
  title?: string;
  /** `labelled` shows the action as text next to the icon (from 640px). */
  variant?: ToggleVariant;
  className?: string;
}>;

const toggleBase =
  'focus-ring relative z-10 inline-flex items-center justify-center gap-2 rounded-btn border border-line bg-surface/95 text-ink transition-colors hover:border-line-hover aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:border-line';
const toggleSize: Record<ToggleVariant, string> = {
  icon: 'h-11 w-11',
  labelled: 'h-11 min-w-11 px-3 text-sub font-medium',
};

/**
 * Save and compare toggles of a car. Both persist in the browser through the shared
 * providers. Compare refuses a car past the limit: the button stays focusable with
 * aria-disabled and points to the reason, instead of silently doing nothing.
 */
export function SavedCarToggles({ slug, title, variant = 'icon', className }: SavedCarTogglesProps) {
  return (
    <div className={cn('flex gap-1.5', className)}>
      <FavoriteToggle slug={slug} title={title} variant={variant} />
      <CompareToggle slug={slug} title={title} variant={variant} />
    </div>
  );
}

type ToggleProps = Readonly<{ slug: string; title?: string; variant: ToggleVariant }>;

/**
 * A name that stays put while aria-pressed carries the state, and that starts with the
 * visible text (WCAG 2.5.3): "В обране — BMW X5".
 */
function stableName(action: string, title: string | undefined): string {
  return title ? `${action} — ${title}` : action;
}

function ToggleText({ variant, children }: { variant: ToggleVariant; children: string }) {
  if (variant === 'icon') return null;
  return (
    <span aria-hidden className="hidden sm:inline">
      {children}
    </span>
  );
}

function FavoriteToggle({ slug, title, variant }: ToggleProps) {
  const t = useTranslations('favorites');
  const { has, toggle, ready } = useFavorites();
  const isSaved = ready && has(slug);
  const action = t('save');
  return (
    <button
      type="button"
      aria-label={stableName(action, title)}
      aria-pressed={isSaved}
      onClick={() => toggle(slug)}
      className={cn(toggleBase, toggleSize[variant])}
    >
      <svg viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden className={cn('h-[18px] w-[18px] shrink-0', isSaved ? 'fill-lot-gold stroke-lot-gold' : 'fill-transparent stroke-current')}>
        <path d="M12 21c-4.8-3.6-8-6.7-8-10.2C4 8 6 6 8.5 6c1.4 0 2.7.7 3.5 1.8C12.8 6.7 14.1 6 15.5 6 18 6 20 8 20 10.8c0 3.5-3.2 6.6-8 10.2z" />
      </svg>
      <ToggleText variant={variant}>{action}</ToggleText>
    </button>
  );
}

function CompareToggle({ slug, title, variant }: ToggleProps) {
  const t = useTranslations('compare');
  const reasonId = useId();
  const { has, canAdd, toggle, ready } = useCompare();
  const isCompared = ready && has(slug);
  const isFull = ready && !isCompared && !canAdd(slug);
  const action = t('add');
  return (
    <>
      <button
        type="button"
        aria-label={stableName(action, title)}
        aria-pressed={isCompared}
        aria-disabled={isFull || undefined}
        aria-describedby={isFull ? reasonId : undefined}
        onClick={() => {
          if (!isFull) toggle(slug);
        }}
        className={cn(toggleBase, toggleSize[variant], isCompared && 'border-lot-gold text-lot-gold')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className="h-[18px] w-[18px] shrink-0">
          <path d="M7 4v16M7 4 4 8m3-4 3 4M17 20V4m0 16 3-4m-3 4-3-4" />
        </svg>
        <ToggleText variant={variant}>{action}</ToggleText>
      </button>
      {isFull && (
        <span id={reasonId} className="sr-only">
          {t('full')}
        </span>
      )}
    </>
  );
}
