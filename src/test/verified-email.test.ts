import { describe, expect, it } from 'vitest';
import { hasVerifiedEmail } from '../../supabase/functions/_shared/verified-email';

describe('welcome and onboarding email only go to a proven address', () => {
  it('refuses an email sign-up that was confirmed automatically', () => {
    expect(hasVerifiedEmail({
      email: 'victim@example.com',
      identities: [{ provider: 'email', identity_data: { email: 'victim@example.com', email_verified: false } }],
    })).toBe(false);
  });

  it('allows an address a sign-in provider vouches for', () => {
    expect(hasVerifiedEmail({
      email: 'Parent@Example.com',
      identities: [{ provider: 'google', identity_data: { email: 'parent@example.com', email_verified: true } }],
    })).toBe(true);
  });

  it('refuses when the verified identity is for another address', () => {
    expect(hasVerifiedEmail({
      email: 'victim@example.com',
      identities: [{ provider: 'google', identity_data: { email: 'me@example.com', email_verified: true } }],
    })).toBe(false);
  });

  it('refuses an account with no identities', () => {
    expect(hasVerifiedEmail({ email: 'victim@example.com' })).toBe(false);
  });
});
