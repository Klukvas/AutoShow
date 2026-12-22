import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import messages from '../../../messages/en.json';
import { LeadForm } from '../lead/lead-form';
import { PackageSelect } from '../lead/package-select';
import { SellCarForm } from '../lead/sell-car-form';
import { DemoNotice, DemoSuccess } from './demo-notice';
import { DemoProvider } from './demo-provider';

const h = React.createElement;

function render(enabled: boolean, ...children: React.ReactNode[]) {
  return renderToStaticMarkup(
    h(NextIntlClientProvider, {
      locale: 'en',
      timeZone: 'UTC',
      messages,
      children: h(DemoProvider, { enabled, children: h(React.Fragment, null, ...children) }),
    }),
  );
}

describe('demo disclaimer', () => {
  // Vitest compiles the storefront's preserved JSX with the classic runtime.
  beforeAll(() => { vi.stubGlobal('React', React); });
  afterAll(() => { vi.unstubAllGlobals(); });

  it('leaves dealer pages without demo content or form descriptions', () => {
    const html = render(
      false,
      h(DemoNotice, { variant: 'bar' }),
      h(DemoNotice, { variant: 'footer' }),
      h(DemoNotice, { variant: 'listing' }),
      h(DemoNotice, { variant: 'form', id: 'notice' }),
      h(LeadForm, {}),
      h(SellCarForm, {}),
    );
    for (const copy of Object.values(messages.demo)) expect(html).not.toContain(copy);
    expect(html).not.toContain('fluxlab.dev');
    expect(html).not.toContain('aria-describedby');
    expect(html).toContain(renderToStaticMarkup(messages.lead.subtitle));
  });

  it.each(['bar', 'footer'] as const)('links to the studio in the %s', (variant) => {
    const html = render(true, h(DemoNotice, { variant }));
    expect(html).toContain(variant === 'bar' ? messages.demo.bar : messages.demo.design);
    const link = html.match(/<a .*?<\/a>/)?.[0];
    expect(link).toContain('href="https://fluxlab.dev"');
    expect(link).toContain('target="_blank"');
    expect(link).toContain('rel="noopener noreferrer"');
    expect(link).toContain('focus-ring');
    expect(link).toContain('underline');
    expect(link).toContain(variant === 'bar' ? messages.demo.barCta : messages.demo.order);
    expect(link).toContain(`class="sr-only"> (${messages.demo.newTab})`);
  });

  it('describes each form with its own notice and announces success', () => {
    const html = render(true, h(LeadForm, {}), h(SellCarForm, {}), h(DemoSuccess));
    const forms = html.match(/<form\b.*?<\/form>/gs) ?? [];
    expect(forms).toHaveLength(2);
    const ids = forms.map((form) => {
      const id = form.match(/aria-describedby="([^"]+)"/)?.[1];
      expect(id).toBeTruthy();
      expect(form).toContain(`<p id="${id}"`);
      expect(form).toContain(messages.demo.form);
      return id;
    });
    expect(new Set(ids).size).toBe(2);
    expect(html).toContain('role="status"');
    expect(html).toContain(messages.demo.success);
    expect(render(true, h(DemoNotice, { variant: 'listing' }))).toContain(messages.demo.listing);
  });

  it('shows the payment follow-up only to dealer visitors', () => {
    const select = h(PackageSelect, {
      packages: [{
        id: 'basic', title: 'Basic', priceUah: 100, description: null,
        channels: [], features: [], isFeatured: false,
      }],
      value: 'basic',
      onChange: vi.fn(),
    });
    expect(render(false, select)).toContain(messages.sell.packageNote);
    expect(render(true, select)).not.toContain(messages.sell.packageNote);
  });
});
