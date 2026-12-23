'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/scroll-lock';
import { isTopFocusTrap, useFocusTrap } from '@/lib/use-focus-trap';
import { outlineButton } from '../ui/styles';
import { CONTACT_CTA_HREF, NAV_LINKS, isCurrentSection } from './nav-links';
import { ColourModeSwitch, LanguageSelect } from './preference-controls';

const DESKTOP_QUERY = '(min-width: 1024px)';

/**
 * The sections as a full-screen modal dialog: focus stays inside while it is open,
 * Escape or the close button dismiss it, and focus returns to the menu button (the
 * shared focus trap restores the element that was focused before it opened).
 * Portaled to <body>, where the theme's tokens and fonts are set.
 */
export function MobileMenu({
  brand,
  pathname,
  onClose,
}: {
  brand: React.ReactNode;
  pathname: string;
  onClose: () => void;
}) {
  const t = useTranslations('compact.nav');
  const tNav = useTranslations('nav');
  const dialogRef = useFocusTrap<HTMLDivElement>(true);

  useMenuDismissal(dialogRef, onClose);

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={tNav('menuLabel')}
      data-lenis-prevent
      className="fixed inset-0 z-[100] flex flex-col overflow-y-auto overscroll-contain bg-bg px-5 pb-[max(2rem,env(safe-area-inset-bottom))] text-ink motion-safe:animate-[compact-fade-in_160ms_ease-out]"
    >
      <div className="flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-line">
        <div className="flex min-w-0 items-center">{brand}</div>
        <button
          type="button"
          aria-label={tNav('menuClose')}
          onClick={onClose}
          className="focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded-btn border border-line text-[1.25rem] text-ink"
        >
          <span aria-hidden>×</span>
        </button>
      </div>
      <MenuLinks pathname={pathname} label={tNav('menuLabel')} onNavigate={onClose} />
      <div className="mt-8 flex flex-col gap-3">
        <Link
          href={CONTACT_CTA_HREF}
          onClick={onClose}
          className={cn(outlineButton, 'min-h-12 w-full')}
        >
          {t('cta')} <span aria-hidden>↗</span>
        </Link>
        <div className="flex gap-3">
          <LanguageSelect className="flex-1" />
          <ColourModeSwitch />
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Locks the page under the menu and closes it on Escape or when the desktop nav appears. */
function useMenuDismissal(dialogRef: React.RefObject<HTMLDivElement | null>, onClose: () => void) {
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
}

function MenuLinks({
  pathname,
  label,
  onNavigate,
}: {
  pathname: string;
  label: string;
  onNavigate: () => void;
}) {
  const t = useTranslations('compact.nav');
  return (
    <nav aria-label={label} className="mt-4 flex flex-col">
      {NAV_LINKS.map((link) => {
        const isCurrent = isCurrentSection(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              'focus-ring border-b py-4 font-heading text-[1.625rem] font-semibold',
              isCurrent ? 'border-lot-gold text-ink' : 'border-line text-ink',
            )}
          >
            {t(link.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
