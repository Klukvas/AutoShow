'use client';

/**
 * Last-resort error boundary.
 *
 * `global-error.tsx` replaces the root layout entirely when the root layout
 * itself (or anything above `app/error.tsx`, e.g. `NextIntlClientProvider`)
 * throws. Because the root layout is not rendered, this file must own the
 * `<html>`/`<body>` elements and cannot rely on next-intl, Tailwind, global
 * CSS, theme tokens or any other project import. Colours are the browser's
 * native system colours (`Canvas`, `CanvasText`, `ButtonFace`, …) with
 * `color-scheme: light dark`, so contrast is guaranteed by the platform in both
 * appearances and in forced-colours mode, whichever theme the build uses.
 *
 * `error`/`reset` come with Next's contract. Their contents are not rendered:
 * production redacts server messages, and the retry must issue a fresh
 * document request rather than re-render the already-failed tree.
 */
const GLOBAL_ERROR_CSS = `
:root{color-scheme:light dark}
.ge-retry:focus-visible{outline:3px solid CanvasText;outline-offset:3px}
`;

export default function GlobalError({
  // Intentionally unused props, kept for the Next error-boundary contract.
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="uk">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style dangerouslySetInnerHTML={{ __html: GLOBAL_ERROR_CSS }} />
      </head>
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          backgroundColor: 'Canvas',
          color: 'CanvasText',
          fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        <main
          style={{
            display: 'flex',
            minHeight: '100vh',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            boxSizing: 'border-box',
          }}
        >
          <div
            role="alert"
            style={{
              width: '100%',
              maxWidth: '32rem',
              padding: '40px clamp(12px, 5vw, 28px)',
              boxSizing: 'border-box',
              textAlign: 'center',
              overflowWrap: 'anywhere',
              border: '1px solid CanvasText',
              borderRadius: '16px',
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: '22px',
                lineHeight: 1.25,
                fontWeight: 600,
              }}
            >
              Сервіс тимчасово недоступний
            </h1>
            <p style={{ margin: '8px 0 0', fontSize: '16px', lineHeight: 1.5 }}>
              Не вдалося завантажити дані сайту. Спробуйте оновити сторінку за хвилину.
            </p>
            <button
              type="button"
              className="ge-retry"
              onClick={() => window.location.reload()}
              style={{
                marginTop: '24px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '44px',
                minWidth: '44px',
                maxWidth: '100%',
                boxSizing: 'border-box',
                padding: '0 20px',
                border: '1px solid ButtonText',
                borderRadius: '12px',
                backgroundColor: 'ButtonFace',
                color: 'ButtonText',
                fontSize: '16px',
                fontWeight: 500,
                fontFamily: 'inherit',
                cursor: 'pointer',
              }}
            >
              Спробувати ще раз
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
