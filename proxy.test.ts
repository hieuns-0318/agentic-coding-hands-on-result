import { describe, it, expect } from 'vitest';
import { config } from './proxy';

/**
 * Regression guard for the proxy matcher.
 *
 * Bug: static font assets (/fonts/*.woff2) were NOT excluded from the
 * middleware matcher, so during the prelaunch phase the access-control
 * gate 302-redirected them to "/". The browser then received HTML
 * instead of the font binary and the countdown digit font (DSEG7Classic)
 * failed to load, falling back to monospace.
 *
 * Fix: font extensions are excluded from `config.matcher` so static
 * assets bypass the proxy entirely. These tests assert that contract.
 */
describe('proxy config.matcher', () => {
  // Next.js applies the matcher to the request pathname. We reconstruct the
  // regex from the actual exported pattern so the test stays in lockstep with
  // the source (no duplicated pattern string).
  const pattern = config.matcher[0];
  const matcher = new RegExp(`^${pattern}$`);

  const goesThroughProxy = (path: string) => matcher.test(path);

  describe('static assets are excluded (must bypass proxy)', () => {
    const excludedAssets = [
      '/fonts/DigitalNumbers-Regular.woff2',
      '/fonts/DigitalNumbers-Regular.woff',
      '/fonts/some-font.ttf',
      '/fonts/some-font.otf',
      '/prelaunch-bg.png',
      '/logo.svg',
      '/image.jpg',
      '/image.jpeg',
      '/anim.gif',
      '/photo.webp',
      '/favicon.ico',
    ];

    excludedAssets.forEach((path) => {
      it(`excludes ${path} from the proxy`, () => {
        expect(goesThroughProxy(path)).toBe(false);
      });
    });
  });

  describe('application routes still pass through the proxy', () => {
    const proxiedRoutes = [
      '/',
      '/login',
      '/protected',
      '/auth/callback',
      '/user-profile',
      '/kudos',
    ];

    proxiedRoutes.forEach((path) => {
      it(`routes ${path} through the proxy`, () => {
        expect(goesThroughProxy(path)).toBe(true);
      });
    });
  });
});

/**
 * Access-control assertions for /kudos.
 *
 * The route is auth-gated: in the launched phase an unauthenticated visitor
 * must be redirected to /login; in prelaunch every non-"/" path redirects to "/".
 * These tests use the pure resolveAccess() function (same logic the proxy runs)
 * so no HTTP stack is needed.
 */
import { resolveAccess } from './lib/access-control';

describe('/kudos access control', () => {
  it('redirects unauthenticated visitors to /login in the launched phase', () => {
    const decision = resolveAccess({
      path: '/kudos',
      isPrelaunch: false,
      isAuthenticated: false,
    });
    expect(decision).toEqual({ allow: false, redirectTo: '/login' });
  });

  it('allows authenticated visitors through in the launched phase', () => {
    const decision = resolveAccess({
      path: '/kudos',
      isPrelaunch: false,
      isAuthenticated: true,
    });
    expect(decision).toEqual({ allow: true });
  });

  it('redirects to / during prelaunch regardless of auth', () => {
    const unauthenticated = resolveAccess({
      path: '/kudos',
      isPrelaunch: true,
      isAuthenticated: false,
    });
    expect(unauthenticated).toEqual({ allow: false, redirectTo: '/' });

    const authenticated = resolveAccess({
      path: '/kudos',
      isPrelaunch: true,
      isAuthenticated: true,
    });
    expect(authenticated).toEqual({ allow: false, redirectTo: '/' });
  });
});
