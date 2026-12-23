import { useTranslations } from 'next-intl';
import type { ListingModel } from '@/lib/storefront/listing-model';
import { cn } from '@/lib/cn';
import { LeadCta } from '../lead/lead-cta';
import { phoneHref } from '../shell/nav-links';
import { quietButton, signatureButton } from '../ui/styles';

/** Phones only: call and request stay within reach while the visitor scrolls the car. */
export function MobileCallBar({ model }: { model: ListingModel }) {
  const t = useTranslations('listing');
  const tel = phoneHref(model.callPhoneOverride ?? model.branding?.contactPhone);
  if (!tel && !model.acceptsLeads) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 lg:hidden">
      <div className="flex gap-2.5">
        {tel && (
          <a href={tel} className={cn(quietButton, 'min-h-12', model.acceptsLeads ? 'shrink-0' : 'flex-1')}>
            {t('callCta')}
          </a>
        )}
        {model.acceptsLeads && (
          <LeadCta type="callback" className={cn(signatureButton, 'min-h-12 min-w-0 flex-1')}>
            {t('messageCta')}
          </LeadCta>
        )}
      </div>
    </div>
  );
}
