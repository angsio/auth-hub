import { rateLimit, ipKeyGenerator, MINUTE, HOUR } from 'express-rate-limit'

// (req) -> string, rate-limit key from Cloudflare client IP or req.ip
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
