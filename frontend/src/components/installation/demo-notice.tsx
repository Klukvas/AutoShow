'use client';

import { useLocale, useTranslations } from 'next-intl';
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { useDemoDisclaimer } from './demo-provider';

const studioUrls = {
  en: 'https://flux-lab.dev/en/projects/autoflow',
  uk: 'https://flux-lab.dev/uk/projects/autoflow',
} as const;

type DemoNoticeProps =
  | { variant: 'bar' | 'listing' | 'footer' }
  | { variant: 'form'; id: string };

export function DemoNotice(props: DemoNoticeProps) {
  return useDemoDisclaimer() ? <EnabledNotice {...props} /> : null;
}

function EnabledNotice(props: DemoNoticeProps) {
  const t = useTranslations('demo');
  const locale = useLocale();

  function studioLink() {
    return (
      <a
        href={locale === 'en' ? studioUrls.en : studioUrls.uk}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring text-ink underline underline-offset-4"
      >
        {props.variant === 'bar' ? t('barCta') : t('order')}
        {props.variant === 'footer' && <span aria-hidden="true"> ↗</span>}
        <span className="sr-only"> ({t('newTab')})</span>
      </a>
    );
  }

  switch (props.variant) {
    case 'bar':
      return (
        <p className="flex flex-col items-center justify-center gap-x-2 border-b border-line bg-surface px-5 py-2 text-center text-sub font-medium text-ink md:flex-row md:flex-wrap md:px-8">
          <span>{t('bar')}</span>
          {studioLink()}
        </p>
      );
    case 'listing':
      return (
        <p className="rounded-card border border-line bg-bg p-3 text-sub font-medium text-ink md:mt-3">
          {t('listing')}
        </p>
      );
    case 'footer':
      return (
        <div data-demo-footer className="space-y-2 border-t border-line bg-surface px-5 py-5 text-body-md md:px-8">
          <p className="text-ink-2">{t('design')}</p>
          {studioLink()}
        </div>
      );
    case 'form':
      return (
        <p id={props.id} className="text-sub font-medium text-ink">
          {t('form')}
        </p>
      );
  }
}

export function SellCarCopy({ children, step = false }: { children: ReactNode; step?: boolean }) {
  if (!useDemoDisclaimer()) return children;
  return step ? <DemoSellStep /> : null;
}

function DemoSellStep() {
  const t = useTranslations('demo');
  return t('sellStep');
}

export function DemoSuccess() {
  const t = useTranslations('demo');
  return (
    <p role="status" className="text-body-md font-medium text-ok">
      {t('success')}
    </p>
  );
}

export function DemoFormId({ children }: { children: (noticeId: string) => ReactNode }) {
  const noticeId = useId();
  return children(noticeId);
}

// Keep the native form and its original child positions when demo mode is off.
export const DemoForm = forwardRef<HTMLFormElement, ComponentPropsWithoutRef<'form'>>(
  function DemoForm({ children, ...props }, ref) {
    const noticeId = useId();
    return (
      <form {...props} ref={ref} aria-describedby={noticeId}>
        <DemoNotice variant="form" id={noticeId} />
        {children}
      </form>
    );
  },
);
