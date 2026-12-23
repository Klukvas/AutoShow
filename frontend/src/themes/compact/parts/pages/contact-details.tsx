import type { ContactsModel } from '@/lib/storefront/contacts-model';

const contactLink = 'focus-ring rounded-chip transition-colors hover:text-lot-gold';
const outboundLink =
  'focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-btn border border-line-input px-4 text-sub font-semibold text-ink hover:border-line-hover';

/** Phone, email, address and messengers of the showroom; whatever is missing is skipped. */
export function ContactDetails({ model }: { model: ContactsModel }) {
  const { t, branding, phone, phoneHref, telegram, viber } = model;
  return (
    <div className="space-y-2">
      {phone && phoneHref && (
        <p>
          <a href={phoneHref} className={`${contactLink} tabular font-heading text-[1.75rem] font-semibold text-ink`}>
            {phone}
          </a>
        </p>
      )}
      {branding?.contactEmail && (
        <p>
          <a href={`mailto:${branding.contactEmail}`} className={`${contactLink} text-[1.0625rem] text-ink`}>
            {branding.contactEmail}
          </a>
        </p>
      )}
      {branding?.address && <p className="text-body-md text-ink-2">{branding.address}</p>}
      {(telegram || viber) && (
        <div className="flex flex-wrap gap-3 pt-3">
          {telegram && (
            <a href={telegram} target="_blank" rel="noopener noreferrer" className={outboundLink}>
              {t('telegram')} <span aria-hidden>↗</span>
            </a>
          )}
          {viber && (
            <a href={viber} target="_blank" rel="noopener noreferrer" className={outboundLink}>
              {t('viber')} <span aria-hidden>↗</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}

/** Opening hours as ruled rows; nothing when the dealer set none. */
export function OpeningHours({ model }: { model: ContactsModel }) {
  const { t, schedule } = model;
  if (schedule.length === 0) return null;
  return (
    <div>
      <h2 className="text-sub font-semibold uppercase tracking-[0.12em] text-ink-2">{t('hoursTitle')}</h2>
      <ul className="mt-3 max-w-sm">
        {schedule.map((line) => (
          <li key={line.day} className="flex justify-between gap-4 border-b border-line py-2.5 text-body-md">
            <span className="font-semibold text-ink">{line.label}</span>
            <span className="tabular text-ink-2">{line.hours}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The showroom on a map, with a link that opens the map service in a new tab. */
export function ShowroomMap({ model }: { model: ContactsModel }) {
  const { t, mapSrc, mapHref } = model;
  if (!mapSrc && !mapHref) return null;
  return (
    <div className="space-y-3">
      {mapSrc && (
        <div className="relative aspect-[16/10] overflow-hidden rounded-card border border-line bg-surface-2">
          <iframe
            src={mapSrc}
            title={t('mapTitle')}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      )}
      {mapHref && (
        <a href={mapHref} target="_blank" rel="noopener noreferrer" className="focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-chip text-body-md font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-lot-gold">
          {t('mapCta')} <span aria-hidden>↗</span>
        </a>
      )}
    </div>
  );
}
