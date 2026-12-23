import { StorefrontFallback } from '@/components/theme/storefront-fallback';
import { NotFoundContent } from './not-found-content';

/**
 * Storefront 404. Admin 404s never reach this file: Next 15 gives a server component no
 * request path (only middleware could pass one), so the admin area answers its own
 * misses with `(admin)/admin/not-found.tsx` and its `[...missing]` catch-all instead.
 */
export default function NotFound() {
  return (
    <StorefrontFallback withThemeScript>
      <NotFoundContent />
    </StorefrontFallback>
  );
}
