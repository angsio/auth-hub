import { randomBytes } from 'node:crypto'

import { Session } from './models/index.js'

const COOKIE = 'fc_session'
const LIFETIME_DAYS = 30
const ID_BYTES = 32

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    domain: process.env.COOKIE_DOMAIN,
    path: '/',
    maxAge: LIFETIME_DAYS * 24 * 60 * 60 * 1000,
})

// (header: string | undefined, name: string) -> string | null
const readCookie = (header, name) => {
    const found = (header ?? '')
        .split(';')
        .map(part => part.trim().split('='))
        .find(([key]) => key === name)

    return found ? decodeURIComponent(found[1]) : null
}

// (res, user) -> Promise<void>, creates a session record and sets fc_session cookie
export const startSession = async (res, user) => {
    const id = randomBytes(ID_BYTES).toString('base64url')

    await Session.create({
        _id: id,
        user: user._id,
        expiresAt: new Date(Date.now() + LIFETIME_DAYS * 24 * 60 * 60 * 1000),
    })

    res.cookie(COOKIE, id, cookieOptions())
}

// (req) -> Promise<User | null>, resolves active session cookie to its user
export const currentUser = async (req) => {
    const id = readCookie(req.headers.cookie, COOKIE)
    if (!id) return null

    const session = await Session.findById(id).populate('user')

    return session?.user ?? null
}

// (req, res) -> Promise<void>, deletes session record and clears fc_session cookie
export const endSession = async (req, res) => {
    const id = readCookie(req.headers.cookie, COOKIE)
    if (id) await Session.findByIdAndDelete(id)

    res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined })
}
