'use client';

import { useId } from 'react';
import { cn } from '@/lib/cn';
import { fieldControl, fieldLabel } from '../ui/styles';

export type Option = Readonly<{ value: string; label: string }>;

const control = 'h-12 border-line-input focus:border-ink';

/** A labelled native select; hidden when its directory is empty. */
export function SelectField({
  name,
  label,
  value,
  anyLabel,
  options,
}: {
  name: string;
  label: string;
  value: string | null;
  anyLabel?: string;
  options: readonly Option[];
}) {
  const id = useId();
  if (options.length === 0) return null;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          defaultValue={value ?? ''}
          className={cn(fieldControl, control, 'cursor-pointer appearance-none pr-9')}
        >
          {anyLabel !== undefined && <option value="">{anyLabel}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[0.625rem] text-ink-2">
          ▼
        </span>
      </div>
    </div>
  );
}

/** A price bound: any non-negative amount, so 12 345 is as valid as 12 300. */
export function NumberField({ name, label, value }: { name: string; label: string; value: string | null }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="number"
        inputMode="numeric"
        min={0}
        step="any"
        defaultValue={value ?? ''}
        className={cn(fieldControl, control, 'tabular')}
      />
    </div>
  );
}

export function SearchField({
  label,
  placeholder,
  value,
}: {
  label: string;
  placeholder: string;
  value: string | null;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <input
        id={id}
        name="q"
        type="search"
        enterKeyHint="search"
        maxLength={120}
        placeholder={placeholder}
        defaultValue={value ?? ''}
        className={cn(fieldControl, control)}
      />
    </div>
  );
}
