'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import type { PublicListing } from '@/lib/api/types';
import { catalogLabel } from '@/lib/catalog-label';
import { cn } from '@/lib/cn';
import type { CompareRowView } from '@/lib/compare-rows';
import type { Comparison } from '@/lib/storefront/compare-state';
import { CarPhoto, orderedImages } from '../card/car-photo';

type Labels = Readonly<{
  region: string;
  remove: string;
  best: string;
  noDiff: string;
  row: (key: string) => string;
}>;

const stickyCell = 'sticky left-0 z-10 bg-bg';

/**
 * Cars as columns, specs as rows. On a narrow screen the table scrolls sideways inside
 * its own focusable region (arrow keys scroll it), with the spec names pinned on the
 * left; the page itself never scrolls sideways.
 */
export function CompareTable({
  comparison,
  labels,
  onRemove,
}: {
  comparison: Comparison;
  labels: Labels;
  onRemove: (slug: string) => void;
}) {
  return (
    <div
      role="region"
      aria-label={labels.region}
      tabIndex={0}
      className="focus-ring -mx-5 max-w-[100vw] overflow-x-auto px-5 md:mx-0 md:px-0"
    >
      <table className="w-full min-w-[600px] border-collapse text-left">
        <thead>
          <tr>
            <td className={cn(stickyCell, 'w-[124px] p-2')} />
            {comparison.cars.map((car) => (
              <CarHeader key={car.id} car={car} removeLabel={labels.remove} onRemove={onRemove} />
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison.rows.map((rowView) => (
            <SpecRow key={rowView.row.key} label={labels.row(rowView.row.key)} rowView={rowView} cars={comparison.cars} bestLabel={labels.best} />
          ))}
        </tbody>
      </table>
      {comparison.rows.length === 0 && <p className="py-4 text-body-md text-ink-2">{labels.noDiff}</p>}
    </div>
  );
}

function CarHeader({ car, removeLabel, onRemove }: { car: PublicListing; removeLabel: string; onRemove: (slug: string) => void }) {
  const locale = useLocale();
  const name = [catalogLabel(car.make, locale), catalogLabel(car.model, locale)].filter(Boolean).join(' ') || car.title;
  return (
    <th scope="col" className="min-w-[160px] p-2 align-top font-normal">
      <div className="flex flex-col gap-2">
        <Link href={`/cars/${car.slug}`} tabIndex={-1} aria-hidden className="relative block aspect-[4/3] overflow-hidden bg-surface-2">
          <CarPhoto media={orderedImages(car.media)[0]} alt="" sizes="240px" />
        </Link>
        <Link href={`/cars/${car.slug}`} className="focus-ring rounded-chip font-heading text-[1.125rem] font-semibold text-ink hover:underline hover:decoration-lot-gold hover:underline-offset-4">
          {name}
        </Link>
        <button
          type="button"
          onClick={() => onRemove(car.slug)}
          aria-label={`${removeLabel}: ${name}`}
          className="focus-ring inline-flex min-h-11 items-center self-start rounded-btn px-1 text-sub font-semibold text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-danger"
        >
          {removeLabel}
        </button>
      </div>
    </th>
  );
}

function SpecRow({ label, rowView, cars, bestLabel }: { label: string; rowView: CompareRowView; cars: readonly PublicListing[]; bestLabel: string }) {
  const { values, best, uniform } = rowView;
  return (
    <tr className="border-t border-line">
      <th scope="row" className={cn(stickyCell, 'p-2 py-3 text-sub font-semibold text-ink-2')}>
        {label}
      </th>
      {values.map((value, index) => {
        const isBest = best.includes(index);
        return (
          <td
            key={cars[index].id}
            className={cn('tabular p-2 py-3 text-body-md', isBest ? 'font-semibold text-ok' : uniform ? 'text-ink-2' : 'font-semibold text-ink')}
          >
            {value}
            {isBest && (
              <>
                <span aria-hidden> ✓</span>
                <span className="sr-only"> — {bestLabel}</span>
              </>
            )}
          </td>
        );
      })}
    </tr>
  );
}
