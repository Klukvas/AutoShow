'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { outlineButton, pageContainer } from '../ui/styles';
import { MobileMenu } from './mobile-menu';
import { CONTACT_CTA_HREF, NAV_LINKS, isCurrentSection } from './nav-links';
import { ColourModeSwitch, LanguageSelect } from './preference-controls';
import { CompareLink, FavoritesLink } from './saved-links';

/**
 * Light editorial header: dealer identity, the four sections, saved-car shortcuts,
 * preferences and the outlined "let's talk" call to action, over one fine divider.
 * Below 1024px the sections move into a modal menu.
 */
export function SiteHeader({ brand }: { brand: React.ReactNode }) {
  const t = useTranslations('compact.nav');
  const tNav = useTranslations('nav');
  const pathname = usePathname();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // A followed link (or back/forward) closes the menu.
  useEffect(() => closeMenu(), [pathname, closeMenu]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className={cn(pageContainer, 'flex h-[72px] items-center justify-between gap-4')}>
        <div className="flex min-w-0 items-center">{brand}</div>
        <nav aria-label={tNav('menuLabel')} className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => {
            const isCurrent = isCurrentSection(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'focus-ring rounded-chip py-1 text-[0.9375rem] font-medium underline-offset-[10px] transition-colors',
                  isCurrent ? 'text-ink underline decoration-lot-gold decoration-2' : 'text-ink-2 hover:text-ink',
                )}
              >
                {t(link.labelKey)}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <FavoritesLink />
          <CompareLink />
          <ColourModeSwitch className="hidden sm:flex" />
          <LanguageSelect className="hidden w-[132px] lg:block" />
          <Link href={CONTACT_CTA_HREF} className={cn(outlineButton, 'hidden lg:inline-flex')}>
            {t('cta')} <span aria-hidden>↗</span>
          </Link>
          <button
            type="button"
            aria-label={tNav('menuOpen')}
            aria-expanded={isMenuOpen}
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-btn border border-line text-ink lg:hidden"
          >
            <MenuIcon />
          </button>
        </div>
      </div>
      {isMenuOpen && <MobileMenu brand={brand} pathname={pathname} onClose={closeMenu} />}
    </header>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 20 14" aria-hidden className="h-3.5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M0 1h20M0 7h20M0 13h20" />
    </svg>
  );
}
