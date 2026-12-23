import type { ContactsProps } from '../contract';
import { cn } from '@/lib/cn';
import { LEAD_FORM_ID } from '@/lib/storefront-behavior/events';
import { LeadForm } from './parts/lead/lead-form';
import { ContactDetails, OpeningHours, ShowroomMap } from './parts/pages/contact-details';
import { pageContainer, pageTitle } from './parts/ui/styles';

/** Showroom contacts, opening hours and map beside the callback form (`/contacts#lead`). */
export function Contacts({ model }: ContactsProps) {
  const { t } = model;
  return (
    <div className={cn(pageContainer, 'py-10 md:py-14')}>
      <h1 className={pageTitle}>{t('title')}</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="compact-contacts-showroom">
            <h2 id="compact-contacts-showroom" className="mb-4 text-sub font-semibold uppercase tracking-[0.12em] text-ink-2">
              {t('showroom')}
            </h2>
            <ContactDetails model={model} />
          </section>
          <OpeningHours model={model} />
          <ShowroomMap model={model} />
        </div>
        <div id={LEAD_FORM_ID} className="min-w-0 scroll-mt-24">
          <LeadForm variant="callback" />
        </div>
      </div>
    </div>
  );
}
