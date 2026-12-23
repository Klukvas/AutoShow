import { getLocale, getTranslations } from 'next-intl/server';
import type { Branding } from '@/lib/api/types';
import type { HomeModel } from '@/lib/storefront/home-model';
import { getFinderDirectories } from '@/lib/storefront-behavior/finder-directories';
import { cn } from '@/lib/cn';
import { pageContainer } from '../ui/styles';
import { Finder } from './finder';
import { HeroPhotos } from './hero-photos';

/**
 * The split hero of the concept: the featured car's photos on the left, the serif
 * headline and the finder on the right. Without a featured car (empty inventory) the
 * finder leads alone. The finder's directories are optional and cached; a failed one
 * only hides its control.
 */
export async function Hero({ model }: { model: HomeModel }) {
  const [locale, directories] = await Promise.all([getLocale(), getFinderDirectories()]);
  const { hero, branding } = model;

  return (
    <section className="border-b border-line">
      <div
        className={cn(
          pageContainer,
          'grid gap-8 py-8 md:py-12',
          hero ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14' : 'max-w-[760px]',
        )}
      >
        {hero && (
          <div className="order-2 lg:order-1">
            <HeroPhotos listing={hero} />
          </div>
        )}
        <div className={cn('flex flex-col gap-8', hero && 'order-1 lg:order-2 lg:pt-2')}>
          <Headline branding={branding} />
          <Finder
            makes={directories.makes}
            bodyTypes={directories.bodyTypes}
            currency={branding?.defaultCurrency}
            locale={locale}
          />
        </div>
      </div>
    </section>
  );
}

/** The page's one h1; the dealer's own tagline, when set, speaks under it. */
async function Headline({ branding }: { branding: Branding | null }) {
  const t = await getTranslations('compact.home');
  return (
    <div>
      <h1 className="font-heading text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.01em] text-ink sm:text-[3.25rem] xl:text-[4.25rem]">
        {t('headline')}
      </h1>
      <p className="mt-4 max-w-[520px] text-[1.0625rem] leading-relaxed text-ink-2 md:text-[1.1875rem]">
        {branding?.tagline || t('subline')}
      </p>
    </div>
  );
}
