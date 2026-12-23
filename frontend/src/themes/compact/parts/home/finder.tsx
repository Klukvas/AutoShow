'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import type { CatalogMake, CatalogRef, Currency } from '@/lib/api/types';
import { catalogLabel } from '@/lib/catalog-label';
import { cn } from '@/lib/cn';
import { signatureButton, underlinedLink } from '../ui/styles';
import { budgetCeilings, formatBudget } from './budget';

type FinderProps = Readonly<{
  makes: readonly CatalogMake[];
  bodyTypes: readonly CatalogRef[];
  currency: Currency | undefined;
  locale: string;
}>;

const CATALOG_PATH = '/cars';

/** The catalogue URL of a finder answer, without the questions left unanswered. */
export function finderHref(form: FormData): string {
  const params = new URLSearchParams();
  for (const [name, value] of form.entries()) {
    if (typeof value === 'string' && value !== '') params.append(name, value);
  }
  const query = params.toString();
  return query ? `${CATALOG_PATH}?${query}` : CATALOG_PATH;
}

/**
 * "Which car are you looking for?": body type, make and budget, sent to the catalogue
 * in its own query format (`bodyType`, `car[]` with a make slug, `priceMax`). A plain
 * GET form underneath, so it works before hydration too; with JavaScript the empty
 * answers are left out of the URL. A directory that failed to load hides its control.
 */
export function Finder({ makes, bodyTypes, currency, locale }: FinderProps) {
  const t = useTranslations('compact.finder');
  const router = useRouter();
  const titleId = useId();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(finderHref(new FormData(event.currentTarget)));
  };

  return (
    <form action={CATALOG_PATH} method="get" onSubmit={submit} aria-labelledby={titleId} className="flex flex-col gap-4">
      <h2 id={titleId} className="text-[1.0625rem] font-semibold text-ink">
        {t('title')}
      </h2>
      {bodyTypes.length > 0 && <BodyTypeChoice bodyTypes={bodyTypes} locale={locale} />}
      <div className="grid gap-3 sm:grid-cols-2">
        {makes.length > 0 && (
          <SelectBox name="car[]" label={t('make')} anyLabel={t('any')}>
            {makes.map((make) => (
              <option key={make.id} value={make.slug}>
                {catalogLabel(make, locale)}
              </option>
            ))}
          </SelectBox>
        )}
        <BudgetSelect currency={currency} locale={locale} />
      </div>
      <button type="submit" className={cn(signatureButton, 'mt-1 min-h-14 w-full text-[1.0625rem]')}>
        {t('submit')} <span aria-hidden>→</span>
      </button>
      <p className="text-center text-body-md">
        <Link href="/contacts#lead" className={underlinedLink}>
          {t('help')}
        </Link>
      </p>
    </form>
  );
}

function BodyTypeChoice({ bodyTypes, locale }: { bodyTypes: readonly CatalogRef[]; locale: string }) {
  const t = useTranslations('compact.finder');
  const choices = [{ slug: '', label: t('anyBody') }, ...bodyTypes.map((type) => ({ slug: type.slug, label: catalogLabel(type, locale) }))];
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{t('bodyType')}</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <label
            key={choice.slug || 'any'}
            className="compact-choice flex min-h-12 min-w-[7.5rem] flex-1 cursor-pointer items-center justify-center rounded-btn border border-line-input px-3 py-2 text-center text-[0.9375rem] font-medium text-ink transition-colors hover:border-line-hover has-[:checked]:border-lot-gold has-[:checked]:bg-lot-gold/[0.08] has-[:checked]:text-lot-gold"
          >
            <input
              type="radio"
              name="bodyType"
              value={choice.slug}
              defaultChecked={choice.slug === ''}
              className="sr-only"
            />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function BudgetSelect({ currency, locale }: { currency: Currency | undefined; locale: string }) {
  const t = useTranslations('compact.finder');
  return (
    <SelectBox name="priceMax" label={t('budget')} anyLabel={t('any')}>
      {budgetCeilings(currency).map((ceiling) => (
        <option key={ceiling} value={ceiling}>
          {t('upTo', { amount: formatBudget(ceiling, currency, locale) })}
        </option>
      ))}
    </SelectBox>
  );
}

function SelectBox({
  name,
  label,
  anyLabel,
  children,
}: {
  name: string;
  label: string;
  anyLabel: string;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="relative flex min-h-14 min-w-0 items-center gap-3 rounded-btn border border-line-input bg-surface px-4 focus-within:border-ink">
      <label htmlFor={id} className="shrink-0 text-[0.9375rem] text-ink-2">
        {label}
      </label>
      <select
        id={id}
        name={name}
        defaultValue=""
        className="focus-ring h-12 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-6 text-right text-[0.9375rem] font-medium text-ink outline-none"
      >
        <option value="">{anyLabel}</option>
        {children}
      </select>
      <span aria-hidden className="pointer-events-none absolute right-4 text-[0.625rem] text-ink-2">
        ▼
      </span>
    </div>
  );
}
