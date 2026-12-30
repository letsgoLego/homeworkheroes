// Whether the account's email address is proven to belong to the person signed in.
// Sign-up by email is confirmed automatically, so `email_confirmed_at` proves nothing:
// anyone can register someone else's address. Proof is a sign-in identity whose
// provider (Google, Apple) vouches for the address, or an email identity that was
// verified through a link sent to that inbox.

type Identity = { provider?: string; identity_data?: Record<string, unknown> | null }
type AccountUser = { email?: string | null; identities?: Identity[] | null }

export function hasVerifiedEmail(user: AccountUser | null | undefined): boolean {
  const email = user?.email?.trim().toLowerCase()
  if (!email) return false
  return (user?.identities ?? []).some((identity) => {
    const data = identity.identity_data ?? {}
    const identityEmail = typeof data['email'] === 'string' ? data['email'].trim().toLowerCase() : ''
    return identityEmail === email && data['email_verified'] === true
  })
}
