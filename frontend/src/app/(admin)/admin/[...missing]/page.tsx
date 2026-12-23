import { notFound } from 'next/navigation';

/**
 * An unknown /admin URL would otherwise fall through to the root, storefront-themed 404.
 * Throwing here routes it to `admin/not-found.tsx`; every real admin route is more
 * specific than this catch-all and wins over it.
 */
export default function MissingAdminPage() {
  notFound();
}
