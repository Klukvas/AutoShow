import type { Branding, PublicListing } from '@/lib/api/types';
import { phoneHref } from '../shell/nav-links';

export type SellerContact = Readonly<{
  /** A consignment car with the owner's phone: calls go to the owner, not the showroom. */
  isPrivateSeller: boolean;
  phone: string | null;
  phoneHref: string | null;
}>;

/** Who answers the phone for this car: its private owner, or the showroom. */
export function sellerContact(listing: PublicListing, branding: Branding | null): SellerContact {
  const isPrivateSeller = listing.seller.type === 'client' && Boolean(listing.seller.phone);
  const phone = (isPrivateSeller ? listing.seller.phone : branding?.contactPhone) ?? null;
  return { isPrivateSeller, phone, phoneHref: phoneHref(phone) };
}
