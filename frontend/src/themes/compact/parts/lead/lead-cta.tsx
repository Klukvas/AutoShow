'use client';

import { LEAD_FORM_ID, LEAD_TYPE_EVENT } from '@/lib/storefront-behavior/events';
import type { LeadType } from '@/lib/storefront-behavior/use-lead-form';

/**
 * Preselects a lead type in the on-page form, scrolls to it and moves focus to the
 * selected type, so a keyboard user lands inside the form instead of past it.
 */
export function LeadCta({
  type,
  className,
  children,
}: {
  type: LeadType;
  className: string;
  children: React.ReactNode;
}) {
  const activate = () => {
    window.dispatchEvent(new CustomEvent<LeadType>(LEAD_TYPE_EVENT, { detail: type }));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById(LEAD_FORM_ID)
      ?.scrollIntoView({ behavior: prefersReducedMotion ? 'instant' : 'smooth', block: 'start' });
    // The form re-renders with the new type first; focus its selected radio after that.
    window.setTimeout(() => {
      document
        .querySelector<HTMLElement>(`#${LEAD_FORM_ID} [role="radio"][aria-checked="true"]`)
        ?.focus({ preventScroll: true });
    }, 0);
  };
  return (
    <button type="button" onClick={activate} className={className}>
      {children}
    </button>
  );
}
