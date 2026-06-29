import { describe, it, expect } from 'vitest';
import { resolveAccess } from './access-control';

describe('resolveAccess', () => {
  describe('prelaunch phase (isPrelaunch=true)', () => {
    describe('path="/" (homepage)', () => {
      it('allows unauthenticated access to prelaunch homepage', () => {
        const result = resolveAccess({
          path: '/',
          isPrelaunch: true,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows authenticated access to prelaunch homepage', () => {
        const result = resolveAccess({
          path: '/',
          isPrelaunch: true,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });
    });

    describe('non-root paths during prelaunch', () => {
      it('redirects unauthenticated user from /protected to /', () => {
        const result = resolveAccess({
          path: '/protected',
          isPrelaunch: true,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/' });
      });

      it('redirects authenticated user from /protected to / (prelaunch lockdown)', () => {
        const result = resolveAccess({
          path: '/protected',
          isPrelaunch: true,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/' });
      });

      it('redirects from /login during prelaunch', () => {
        const result = resolveAccess({
          path: '/login',
          isPrelaunch: true,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/' });
      });

      it('redirects from /auth/callback during prelaunch', () => {
        const result = resolveAccess({
          path: '/auth/callback',
          isPrelaunch: true,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/' });
      });

      it('redirects from /auth/callback even when authenticated during prelaunch', () => {
        const result = resolveAccess({
          path: '/auth/callback',
          isPrelaunch: true,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/' });
      });

      it('redirects from /user-profile during prelaunch', () => {
        const result = resolveAccess({
          path: '/user-profile',
          isPrelaunch: true,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/' });
      });
    });
  });

  describe('launched phase (isPrelaunch=false)', () => {
    describe('public paths (/login, /auth*, /auth/)', () => {
      it('allows unauthenticated access to /login', () => {
        const result = resolveAccess({
          path: '/login',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows authenticated access to /login', () => {
        const result = resolveAccess({
          path: '/login',
          isPrelaunch: false,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows unauthenticated access to /auth', () => {
        const result = resolveAccess({
          path: '/auth',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows authenticated access to /auth', () => {
        const result = resolveAccess({
          path: '/auth',
          isPrelaunch: false,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows unauthenticated access to /auth/callback', () => {
        const result = resolveAccess({
          path: '/auth/callback',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows authenticated access to /auth/callback', () => {
        const result = resolveAccess({
          path: '/auth/callback',
          isPrelaunch: false,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows unauthenticated access to /auth/error', () => {
        const result = resolveAccess({
          path: '/auth/error',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows unauthenticated access to /auth/refresh', () => {
        const result = resolveAccess({
          path: '/auth/refresh',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows deeply nested auth paths like /auth/custom/route', () => {
        const result = resolveAccess({
          path: '/auth/custom/route',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });
    });

    describe('homepage and protected routes when unauthenticated', () => {
      it('redirects unauthenticated user from / to /login', () => {
        const result = resolveAccess({
          path: '/',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/login' });
      });

      it('redirects unauthenticated user from /protected to /login', () => {
        const result = resolveAccess({
          path: '/protected',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/login' });
      });

      it('redirects unauthenticated user from /user-profile to /login', () => {
        const result = resolveAccess({
          path: '/user-profile',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/login' });
      });

      it('redirects unauthenticated user from /admin to /login', () => {
        const result = resolveAccess({
          path: '/admin',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/login' });
      });
    });

    describe('homepage and protected routes when authenticated', () => {
      it('allows authenticated user to access /', () => {
        const result = resolveAccess({
          path: '/',
          isPrelaunch: false,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows authenticated user to access /protected', () => {
        const result = resolveAccess({
          path: '/protected',
          isPrelaunch: false,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows authenticated user to access /user-profile', () => {
        const result = resolveAccess({
          path: '/user-profile',
          isPrelaunch: false,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows authenticated user to access /admin', () => {
        const result = resolveAccess({
          path: '/admin',
          isPrelaunch: false,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });
    });

    describe('edge cases: paths similar to public paths', () => {
      it('rejects unauthenticated access to /loginx (not exact /login)', () => {
        const result = resolveAccess({
          path: '/loginx',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/login' });
      });

      it('rejects unauthenticated access to /login/ (trailing slash)', () => {
        const result = resolveAccess({
          path: '/login/',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/login' });
      });

      it('rejects unauthenticated access to /authx (not startsWith /auth/)', () => {
        const result = resolveAccess({
          path: '/authx',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/login' });
      });

      it('allows unauthenticated access to /auth (exact)', () => {
        const result = resolveAccess({
          path: '/auth',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows unauthenticated access to /auth/ (with trailing slash)', () => {
        const result = resolveAccess({
          path: '/auth/',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });
    });

    describe('complex path scenarios', () => {
      it('redirects unauthenticated user from /protected/settings to /login', () => {
        const result = resolveAccess({
          path: '/protected/settings',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: false, redirectTo: '/login' });
      });

      it('allows authenticated user to access /protected/settings', () => {
        const result = resolveAccess({
          path: '/protected/settings',
          isPrelaunch: false,
          isAuthenticated: true,
        });
        expect(result).toEqual({ allow: true });
      });

      it('allows unauthenticated access to /auth/oauth2/callback', () => {
        const result = resolveAccess({
          path: '/auth/oauth2/callback',
          isPrelaunch: false,
          isAuthenticated: false,
        });
        expect(result).toEqual({ allow: true });
      });
    });
  });

  describe('matrix completeness', () => {
    it('covers all prelaunch + "/" combinations', () => {
      expect(resolveAccess({ path: '/', isPrelaunch: true, isAuthenticated: false })).toEqual({
        allow: true,
      });
      expect(resolveAccess({ path: '/', isPrelaunch: true, isAuthenticated: true })).toEqual({
        allow: true,
      });
    });

    it('covers all prelaunch + non-root path combinations', () => {
      const testPaths = ['/login', '/protected', '/auth/callback', '/user-profile'];
      testPaths.forEach((path) => {
        expect(resolveAccess({ path, isPrelaunch: true, isAuthenticated: false })).toEqual({
          allow: false,
          redirectTo: '/',
        });
        expect(resolveAccess({ path, isPrelaunch: true, isAuthenticated: true })).toEqual({
          allow: false,
          redirectTo: '/',
        });
      });
    });

    it('covers all launched + public path + auth combinations', () => {
      const publicPaths = ['/login', '/auth', '/auth/callback'];
      publicPaths.forEach((path) => {
        expect(resolveAccess({ path, isPrelaunch: false, isAuthenticated: false })).toEqual({
          allow: true,
        });
        expect(resolveAccess({ path, isPrelaunch: false, isAuthenticated: true })).toEqual({
          allow: true,
        });
      });
    });

    it('covers all launched + protected path + auth combinations', () => {
      const protectedPaths = ['/', '/protected', '/user-profile', '/admin'];
      protectedPaths.forEach((path) => {
        expect(resolveAccess({ path, isPrelaunch: false, isAuthenticated: false })).toEqual({
          allow: false,
          redirectTo: '/login',
        });
        expect(resolveAccess({ path, isPrelaunch: false, isAuthenticated: true })).toEqual({
          allow: true,
        });
      });
    });
  });
});
