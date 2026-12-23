'use client';

import { useId } from 'react';
import { cn } from '@/lib/cn';
import { fieldControl, fieldLabel } from './styles';

type FieldProps = Readonly<{
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  multiline?: boolean;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  inputMode?: 'text' | 'numeric' | 'tel' | 'email';
  maxLength?: number;
}>;

/** Labelled input or textarea with its inline error, tied by aria-describedby. */
export function Field({
  name,
  label,
  type = 'text',
  required,
  multiline,
  error,
  autoComplete,
  placeholder,
  inputMode,
  maxLength,
}: FieldProps) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;
  const control = cn(fieldControl, error ? 'border-danger' : 'border-line-input focus:border-ink');
  const shared = {
    id,
    name,
    maxLength,
    'aria-required': required || undefined,
    'aria-invalid': Boolean(error),
    'aria-describedby': errorId,
  };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label}
        {required && (
          <span aria-hidden className="text-danger">
            {' '}
            *
          </span>
        )}
      </label>
      {multiline ? (
        <textarea {...shared} rows={3} className={cn(control, 'min-h-24 resize-y py-2.5')} />
      ) : (
        <input
          {...shared}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          inputMode={inputMode}
          className={cn(control, 'h-12')}
        />
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-sub font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Honeypot input: bots fill it, the backend silently drops the lead. */
export function Honeypot({ id }: { id: string }) {
  return (
    <div role="presentation" aria-hidden="true" className="pointer-events-none">
      <label className="sr-only" htmlFor={id}>
        Leave this field empty
      </label>
      <input
        id={id}
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
    </div>
  );
}
