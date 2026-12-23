'use client';

import { PACKAGE_PICK_EVENT, SELL_FORM_ID } from '@/lib/storefront-behavior/events';
import { cn } from '@/lib/cn';
import { outlineButton } from '../ui/styles';

/**
 * A tariff's "pick": preselects the package in the sell form and scrolls to it. Without
 * JavaScript it is a plain anchor to the form.
 */
export function PackagePickLink({ packageId, label, ariaLabel }: { packageId: string; label: string; ariaLabel: string }) {
  const pick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent<string>(PACKAGE_PICK_EVENT, { detail: packageId }));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById(SELL_FORM_ID)
      ?.scrollIntoView({ behavior: prefersReducedMotion ? 'instant' : 'smooth', block: 'start' });
  };
  return (
    <a href={`#${SELL_FORM_ID}`} onClick={pick} aria-label={ariaLabel} className={cn(outlineButton, 'mt-auto w-full')}>
      {label} <span aria-hidden>→</span>
    </a>
  );
}
