import { NotFoundContent } from '@/app/not-found-content';
import { EnsureThemeAttribute } from '@/components/theme/ensure-theme-attribute';

/**
 * Admin 404, without the storefront theme wrapper: the admin area keeps its cinematic
 * look whatever storefront theme the image was built with; only the saved light/dark
 * mode is applied.
 */
export default function AdminNotFound() {
  return (
    <>
      <EnsureThemeAttribute />
      <NotFoundContent />
    </>
  );
}
