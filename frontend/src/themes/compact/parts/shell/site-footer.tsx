import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { DemoNotice } from '@/components/installation/demo-notice';
import type { Branding } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { hoursLines } from '@/lib/working-hours';
import { pageContainer } from '../ui/styles';
import { NAV_LINKS, phoneHref } from './nav-links';

const footerLink = 'focus-ring rounded-chip transition-colors hover:text-lot-gold';

/** Quiet colophon: identity and contacts, the sections, opening hours, then the year. */
export async function SiteFooter({ branding }: { branding: Branding | null }) {
  const [t, tNav] = await Promise.all([getTranslations('compact.footer'), getTranslations('compact.nav')]);
  const displayName = branding?.displayName ?? 'AutoFlow';
  const tel = phoneHref(branding?.contactPhone);
  const hours = hoursLines(branding?.workingHours);

  return (
    <footer className="compact-footer border-t border-line bg-surface-2 text-ink">
      <div className={cn(pageContainer, 'grid gap-10 py-14 md:grid-cols-12')}>
        <div className="min-w-0 md:col-span-5">
          <p className="font-heading text-[1.75rem] font-semibold leading-tight">{displayName}</p>
          {branding?.tagline && <p className="mt-3 max-w-[420px] text-body-md text-ink-2">{branding.tagline}</p>}
          <div className="mt-5 space-y-1.5 text-body-md">
            {branding?.contactPhone && tel && (
              <p>
                <a href={tel} className={cn(footerLink, 'tabular font-semibold')}>
                  {branding.contactPhone}
                </a>
              </p>
            )}
            {branding?.contactEmail && (
              <p>
                <a href={`mailto:${branding.contactEmail}`} className={footerLink}>
                  {branding.contactEmail}
                </a>
              </p>
            )}
            {branding?.address && <p className="text-ink-2">{branding.address}</p>}
          </div>
        </div>
        <nav aria-label={t('navTitle')} className="md:col-span-3">
          <h2 className="text-sub font-semibold uppercase tracking-[0.12em] text-ink-2">{t('navTitle')}</h2>
          <ul className="mt-4 space-y-2.5 text-body-md">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={footerLink}>
                  {tNav(link.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {hours.length > 0 && (
          <div className="md:col-span-4">
            <h2 className="text-sub font-semibold uppercase tracking-[0.12em] text-ink-2">{t('hoursTitle')}</h2>
            <ul className="mt-4 space-y-2 text-body-md text-ink-2">
              {hours.map((line) => (
                <li key={line} className="tabular border-b border-line pb-2">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <DemoNotice variant="footer" />
      <div className="border-t border-line">
        <p className={cn(pageContainer, 'tabular py-5 text-sub text-ink-2')}>
          © {new Date().getFullYear()} {displayName}
        </p>
      </div>
    </footer>
  );
}
