/*
 * Class recipes of the Quiz theme. Colours come only from tokens (tokens.css): the
 * terracotta signature is `lot-gold`, the dealer's brand colour is `accent`.
 */

export const pageContainer = 'mx-auto w-full max-w-[1320px] px-5 md:px-10';

const buttonBase =
  'focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 text-center text-[0.9375rem] font-semibold leading-snug transition-colors disabled:cursor-not-allowed disabled:opacity-60';

/** Filled terracotta: the one main action of a block. */
export const signatureButton = `${buttonBase} bg-lot-gold text-surface hover:bg-lot-gold/90`;

/** Terracotta outline: the header call to action and secondary actions. */
export const outlineButton = `${buttonBase} border border-lot-gold bg-surface text-lot-gold hover:bg-lot-gold/[0.06]`;

/** Neutral outline: tertiary actions (retry, remove, load more). */
export const quietButton = `${buttonBase} border border-line-input bg-surface text-ink hover:border-line-hover`;

/** Underlined inline link, the concept's "help me choose" style. */
export const underlinedLink =
  'focus-ring rounded-chip text-ink underline decoration-line-strong decoration-1 underline-offset-[5px] transition-colors hover:decoration-lot-gold';

export const fieldLabel = 'mb-1.5 block text-sub font-semibold text-ink-2';

export const fieldControl =
  'focus-ring block w-full rounded-input border bg-surface px-3.5 text-body-md text-ink outline-none transition-colors placeholder:text-ink-3';

/** Serif section heading, sized for the editorial rhythm of the theme. */
export const sectionTitle =
  'font-heading text-[1.75rem] font-semibold leading-tight text-ink md:text-[2.125rem]';

/** Serif page heading (the one h1 of an inner page). */
export const pageTitle =
  'font-heading text-[2.125rem] font-semibold leading-[1.1] text-ink md:text-[3rem]';
