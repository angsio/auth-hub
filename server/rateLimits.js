import { rateLimit, ipKeyGenerator, MINUTE, HOUR } from 'express-rate-limit'

/*
  Limits on the credential endpoints.

  Only /login and /signup are limited here, deliberately. /auth/me is called by
  every other app on the domain, server to server, once per request they handle.
  Those calls all arrive from one container on the internal network, so they
  would share a single counter and trip it immediately. Guarding /me would take
  the whole domain offline under normal use.
*/

/*
  (req) -> string, who to count this request against.

  Public traffic arrives through a Cloudflare tunnel, and Cloudflare sets
  CF-Connecting-IP to the real visitor, overwriting any copy the caller tried to
  send themselves. That makes it the one address here worth trusting. In
  development there is no tunnel and the header is absent, so fall back to the
  socket address, which trust proxy has already resolved.

  ipKeyGenerator groups IPv6 addresses by subnet. A single IPv6 user is often
  handed a range large enough to give every request a fresh address, which would
  walk straight around any per-address limit.
*/
const byIp = (req) => ipKeyGenerator(req.headers['cf-connecting-ip'] || req.ip)

const shared = {
    keyGenerator: byIp,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
}

export const loginLimiter = rateLimit({
    ...shared,
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { error: 'Too many sign-in attempts. Try again in a few minutes.' },
})

export const signupLimiter = rateLimit({
    ...shared,
    windowMs: 1 * HOUR,
    limit: 5,
    message: { error: 'Too many accounts created from here. Try again later.' },
})
