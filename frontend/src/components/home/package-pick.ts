/*
 * Shared by the tariff cards (client), the sell form (client) and the sell
 * section (server). Kept out of the 'use client' modules: a server component
 * importing a value from one gets a client reference, not the string.
 */

export { PACKAGE_PICK_EVENT, SELL_FORM_ID } from '@/lib/storefront-behavior/events';
