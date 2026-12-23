'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

type ShareState = 'idle' | 'copied' | 'error';

const COPIED_MS = 2000;
const ERROR_MS = 3000;

const isDismissal = (error: unknown) => (error as { name?: string } | null)?.name === 'AbortError';

/**
 * Share the car: the native share sheet where there is one, otherwise the link goes to
 * the clipboard. A refused clipboard write is shown and announced, since a silent
 * no-op reads as a broken button; closing the share sheet is not an error.
 */
export function ShareAction({ title }: { title: string }) {
  const t = useTranslations('listing');
  const [state, setState] = useState<ShareState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flash = (next: Exclude<ShareState, 'idle'>, ms: number) => {
    clearTimeout(timer.current);
    setState(next);
    timer.current = setTimeout(() => setState('idle'), ms);
  };

  const share = async () => {
    const url = window.location.href;
    clearTimeout(timer.current);
    setState('idle');
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      flash('copied', COPIED_MS);
    } catch (error) {
      if (!isDismissal(error)) flash('error', ERROR_MS);
    }
  };

  const message = state === 'copied' ? t('shareCopied') : state === 'error' ? t('shareFailed') : '';
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={share}
        className="focus-ring relative inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-btn border border-line bg-surface px-3 text-sub font-medium text-ink transition-colors hover:border-line-hover"
      >
        <span aria-hidden className="text-lot-gold">
          ↗
        </span>
        <span className="hidden sm:inline">{state === 'copied' ? t('shareCopied') : t('share')}</span>
        <span className="sr-only sm:hidden">{t('share')}</span>
      </button>
      <span
        role="status"
        aria-live="polite"
        className={state === 'error' ? 'text-sub font-medium text-danger' : 'sr-only'}
      >
        {message}
      </span>
    </span>
  );
}
