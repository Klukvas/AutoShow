// The shell renders on every public page, so its module carries the theme's CSS.
import './theme.css';
import { useTranslations } from 'next-intl';
import type { ShellProps } from '../contract';
import { BrandMark } from './parts/shell/brand-mark';
import { CompareTray } from './parts/shell/compare-tray';
import { SiteFooter } from './parts/shell/site-footer';
import { SiteHeader } from './parts/shell/site-header';

/** The Quiz frame: light editorial header, the page, the compare tray and the footer. */
export function Shell({ branding, children }: ShellProps) {
  const t = useTranslations('compact');
  return (
    <div className="compact-frame flex min-h-dvh flex-col bg-bg text-ink">
      <a
        href="#main"
        className="focus-ring sr-only z-50 rounded-btn bg-ink px-4 py-2 text-sub font-semibold text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t('skipToContent')}
      </a>
      <SiteHeader brand={<BrandMark branding={branding} />} />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <CompareTray />
      <SiteFooter branding={branding} />
    </div>
  );
}
