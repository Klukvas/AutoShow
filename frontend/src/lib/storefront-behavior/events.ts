/*
 * Names of the DOM events and element ids that connect call-to-action buttons to the
 * forms on the same page. Plain constants in a module without 'use client': a server
 * component that imports a value from a client module gets a reference, not the value.
 */

/** Custom event carrying the requested lead type to the on-page form. */
export const LEAD_TYPE_EVENT = 'af:lead-type';
/** DOM id the CTA buttons scroll to (the lead form section). */
export const LEAD_FORM_ID = 'lead';
/** Custom event carrying the picked placement package id to the sell form. */
export const PACKAGE_PICK_EVENT = 'af:placement-package';
/**
 * DOM id of the sell form a pick scrolls to: the form itself, not the #sell section, so
 * a preselected tariff is not below the fold on phones.
 */
export const SELL_FORM_ID = 'sell-form';
