'use client';

import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/scroll-lock';
import { isTopFocusTrap, useFocusTrap } from '@/lib/use-focus-trap';
import { quietButton } from '../ui/styles';
import { activeFilterCount } from './filter-params';
import { FilterForm, type FilterDirectories } from './filter-form';

const DESKTOP_QUERY = '(min-width: 1024px)';

/** The filters as a quiet left rail on desktop. */
export function FilterRail({ directories }: { directories: FilterDirectories }) {
  const t = useTranslations('catalog');
  const params = useSearchParams();
  const titleId = useId();
  return (
    <aside aria-labelledby={titleId} className="hidden lg:block">
      <div className="sticky top-[96px] border-t border-ink pt-5">
        <h2 id={titleId} className="mb-5 text-sub font-semibold uppercase tracking-[0.12em] text-ink-2">
          {t('filterTitle')}
        </h2>
        <FilterForm key={params.toString()} directories={directories} />
      </div>
    </aside>
  );
}

/**
 * Below 1024px the same filters open in a modal sheet: focus stays inside, Escape or
 * the close button dismiss it, focus returns to the opener, the page does not scroll
 * behind it, and the apply button stays in reach at the bottom.
 */
export function FilterSheetOpener({ directories }: { directories: FilterDirectories }) {
  const t = useTranslations('catalog');
  const tc = useTranslations('compact.catalog');
  const params = useSearchParams();
  const [isOpen, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const count = activeFilterCount(params);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setOpen(true)}
        className={cn(quietButton, 'w-full sm:w-auto')}
      >
        {t('filtersOpen')}
        {count > 0 && (
          <>
            <span aria-hidden className="tabular rounded-full bg-ink px-2 text-[0.75rem] text-bg">
              {count}
            </span>
            <span className="sr-only">{tc('activeCount', { count })}</span>
          </>
        )}
      </button>
      {isOpen && <FilterSheet directories={directories} onClose={close} paramsKey={params.toString()} />}
    </div>
  );
}

function FilterSheet({
  directories,
  onClose,
  paramsKey,
}: {
  directories: FilterDirectories;
  onClose: () => void;
  paramsKey: string;
}) {
  const t = useTranslations('catalog');
  const titleId = useId();
  const dialogRef = useFocusTrap<HTMLDivElement>(true);

  useEffect(() => {
    lockBodyScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isTopFocusTrap(dialogRef.current)) onClose();
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onResize = () => desktop.matches && onClose();
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onResize);
    return () => {
      unlockBodyScroll();
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onResize);
    };
  }, [dialogRef, onClose]);

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-lenis-prevent
      className="fixed inset-0 z-[100] flex flex-col overflow-y-auto overscroll-contain bg-bg px-5 text-ink motion-safe:animate-[compact-fade-in_160ms_ease-out]"
    >
      <div className="sticky top-0 z-10 -mx-5 flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-line bg-bg px-5">
        <h2 id={titleId} className="font-heading text-[1.5rem] font-semibold">
          {t('filterTitle')}
        </h2>
        <button
          type="button"
          aria-label={t('filtersClose')}
          onClick={onClose}
          className="focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded-btn border border-line text-[1.25rem] text-ink"
        >
          <span aria-hidden>×</span>
        </button>
      </div>
      <div className="flex-1 pt-5">
        <FilterForm key={paramsKey} directories={directories} onApplied={onClose} isSheet />
      </div>
    </div>,
    document.body,
  );
}
