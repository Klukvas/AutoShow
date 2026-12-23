'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useId, useTransition } from 'react';
import { setLocale } from '@/i18n/actions';
import { LOCALES, LOCALE_LABEL, isLocale, resolveLocale } from '@/i18n/locales';
import { cn } from '@/lib/cn';

// The key the head script reads before first paint (components/theme). Themes may not
// import that folder, so the name is repeated here; it is a stored-data contract.
const COLOUR_MODE_STORAGE_KEY = 'af-theme';

type ColourMode = 'light' | 'dark';
const readMode = (): ColourMode =>
  document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

/** Light/dark switch: sets `data-theme` on `<html>` and remembers the choice. */
export function ColourModeSwitch({ className }: { className?: string }) {
  const t = useTranslations('theme');
  const toggle = () => {
    const next: ColourMode = readMode() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(COLOUR_MODE_STORAGE_KEY, next);
    } catch {
      // Storage unavailable (private mode): the choice still applies to this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t('toggle')}
      title={t('toggle')}
      className={cn(
        'focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded-btn border border-line text-ink transition-colors hover:border-line-hover',
        className,
      )}
    >
      <span aria-hidden className="dark:hidden">
        ☾
      </span>
      <span aria-hidden className="hidden dark:inline">
        ☀
      </span>
    </button>
  );
}

/** Language choice as a native, labelled select: the locale cookie, then a refresh. */
export function LanguageSelect({ className }: { className?: string }) {
  const t = useTranslations('nav');
  const locale = resolveLocale(useLocale());
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const id = useId();

  const choose = (value: string) => {
    if (!isLocale(value) || value === locale) return;
    startTransition(async () => {
      await setLocale(value);
      router.refresh();
    });
  };

  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {t('language')}
      </label>
      <select
        id={id}
        value={locale}
        disabled={isPending}
        onChange={(event) => choose(event.target.value)}
        className="focus-ring h-11 w-full appearance-none rounded-btn border border-line bg-surface pl-3 pr-8 text-sub font-semibold text-ink hover:border-line-hover"
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_LABEL[code]}
          </option>
        ))}
      </select>
      <span aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[0.625rem] text-ink-2">
        ▼
      </span>
    </div>
  );
}
