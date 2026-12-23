import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const carsRouteDirectory = dirname(fileURLToPath(import.meta.url));
const publicGroupDirectory = dirname(carsRouteDirectory);
const appDirectory = dirname(publicGroupDirectory);

// A route-level loading.tsx makes production builds alias the /cars prefetch entry and
// hang query-only navigations; the skeleton stays inside cars/page.tsx. A loading.tsx in an
// ancestor segment lands in the same /cars seed data, so it brings the hang back too.
describe('no loading.tsx on the /cars route path', () => {
  it.each([
    ['src/app/(public)/cars', carsRouteDirectory],
    ['src/app/(public)', publicGroupDirectory],
    ['src/app', appDirectory],
  ])('%s has no loading.tsx', (_label, directory) => {
    expect(existsSync(join(directory, 'loading.tsx'))).toBe(false);
  });
});
