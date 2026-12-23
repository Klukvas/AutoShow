'use client';

import Link from 'next/link';
import { cn } from '@/lib/cn';
import { quietButton, signatureButton } from '../ui/styles';

/**
 * Notice of the favorites and compare pages when some saved cars did not load. The
 * slugs are kept, so a retry can still bring them; it is disabled while one runs.
 */
export function SavedLoadError({
  message,
  retryLabel,
  isRetrying,
  onRetry,
}: {
  message: string;
  retryLabel: string;
  isRetrying: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-card border border-danger-line bg-danger-bg p-4 sm:flex-row sm:items-center sm:justify-between">
      <p role="alert" className="text-body-md font-semibold text-danger">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        aria-busy={isRetrying || undefined}
        className={cn(quietButton, 'shrink-0')}
      >
        {retryLabel}
      </button>
    </div>
  );
}

/** Nothing saved: a hint and the way to the catalogue. */
export function SavedEmpty({ message, catalogLabel }: { message: string; catalogLabel: string }) {
  return (
    <div className="flex flex-col items-start gap-5 border-t border-line pt-8">
      <p className="max-w-[560px] text-[1.0625rem] text-ink-2">{message}</p>
      <Link href="/cars" className={signatureButton}>
        {catalogLabel} <span aria-hidden>→</span>
      </Link>
    </div>
  );
}

const MIN_PLACEHOLDERS = 3;
const MAX_PLACEHOLDERS = 6;

/** Placeholder cards while saved cars load: one per saved car, within a sane range. */
export function placeholderCount(savedCount: number): number {
  return Math.min(Math.max(savedCount, MIN_PLACEHOLDERS), MAX_PLACEHOLDERS);
}

/** The card grid's shape in skeleton form, hidden from assistive technology. */
export function CardPlaceholders({ count }: { count: number }) {
  return (
    <div aria-hidden className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-3">
          <div className="aspect-[16/10] animate-pulse bg-skeleton motion-reduce:animate-none" />
          <div className="h-5 w-3/4 animate-pulse rounded-chip bg-skeleton motion-reduce:animate-none" />
          <div className="h-4 w-1/2 animate-pulse rounded-chip bg-skeleton motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
