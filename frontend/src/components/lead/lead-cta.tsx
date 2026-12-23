'use client';

import { Button } from '@/components/ui/button';
import type { CreateLeadBody } from '@/lib/api/types';
import { LEAD_FORM_ID, LEAD_TYPE_EVENT } from '@/lib/storefront-behavior/events';

export type LeadType = CreateLeadBody['type'];

export { LEAD_FORM_ID, LEAD_TYPE_EVENT };

/**
 * Contact-panel CTA that preselects a lead type in the on-page form and
 * scrolls to it — no URL churn, works from the sticky panel and the mobile
 * bottom bar alike.
 */
export function LeadCtaButton({
  type,
  variant = 'outline',
  size = 'lg',
  className,
  children,
}: {
  type: LeadType;
  variant?: 'primary' | 'outline' | 'ghost' | 'solid';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
}) {
  const activate = () => {
    window.dispatchEvent(new CustomEvent<LeadType>(LEAD_TYPE_EVENT, { detail: type }));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(LEAD_FORM_ID)?.scrollIntoView({
      behavior: reduce ? 'instant' : 'smooth',
      block: 'start',
    });
    // The form re-renders with the new type first; then focus its selected radio, so
    // keyboard users land in the form instead of tabbing on past it.
    window.setTimeout(() => {
      document
        .querySelector<HTMLElement>(`#${LEAD_FORM_ID} [role="radio"][aria-checked="true"]`)
        ?.focus({ preventScroll: true });
    }, 0);
  };

  return (
    <Button variant={variant} size={size} className={className} onClick={activate}>
      {children}
    </Button>
  );
}
