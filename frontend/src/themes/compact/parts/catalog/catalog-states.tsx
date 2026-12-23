import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { outlineButton, quietButton } from '../ui/styles';

function StateCard({ title, body, action, isAlert = false }: {
  title: string;
  body: string;
  action: ReactNode;
  isAlert?: boolean;
}) {
  return (
    <div
      role={isAlert ? 'alert' : undefined}
      className={cn(
        'compact-frame flex flex-col items-start gap-4 rounded-card border px-6 py-10 md:px-10',
        isAlert ? 'border-danger-line bg-danger-bg' : 'border-line bg-surface',
      )}
    >
      <h2 className="font-heading text-[1.5rem] font-semibold leading-tight text-ink md:text-[1.75rem]">{title}</h2>
      <p className="max-w-[52ch] text-body-md text-ink-2">{body}</p>
      {action}
    </div>
  );
}

/**
 * The listings request failed: say so instead of an empty list. A plain link, so the
 * retry is a full request even when client navigation is what broke.
 */
export function CatalogError({ retryHref }: { retryHref: string }) {
  const t = useTranslations('catalog');
  return (
    <StateCard
      isAlert
      title={t('errorTitle')}
      body={t('errorBody')}
      action={
        <a href={retryHref} className={quietButton}>
          {t('errorRetry')}
        </a>
      }
    />
  );
}

/** The filters match no car: offer the way back to the whole catalogue. */
export function CatalogEmpty() {
  const t = useTranslations('catalog');
  return (
    <StateCard
      title={t('emptyTitle')}
      body={t('emptyBody')}
      action={
        <Link href="/cars" className={outlineButton}>
          {t('emptyReset')}
        </Link>
      }
    />
  );
}
