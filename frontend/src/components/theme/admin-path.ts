/** The admin area keeps its dark first-visit look whatever the storefront theme prefers. */
export const ADMIN_PATH_PREFIX = '/admin';

export function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_PATH_PREFIX || pathname.startsWith(`${ADMIN_PATH_PREFIX}/`);
}
