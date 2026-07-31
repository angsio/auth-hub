import { randomBytes } from 'node:crypto'

import { Session } from './models/index.js'

const COOKIE = 'fc_session'
const LIFETIME_DAYS = 30
const ID_BYTES = 32

// The cookie is deliberately scoped to the PARENT domain, which is the whole
// trick behind one login for every app: the browser sends it to frangiclave.com
// and to every *.frangiclave.com subdomain, present and future.
//   httpOnly  page scripts cannot read it, so an injected script cannot steal it
//   secure    only ever sent over HTTPS (off in dev, where there is no HTTPS)
//   sameSite  'lax' still sends it when you follow a link between our own apps
const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    domain: process.env.COOKIE_DOMAIN,
    path: '/',
    maxAge: LIFETIME_DAYS * 24 * 60 * 60 * 1000,
})

// (header: string | undefined, name: string) -> string | null
// Express does not parse cookies itself, and one small reader beats a dependency.
const readCookie = (header, name) => {
    const found = (header ?? '')
        .split(';')
        .map(part => part.trim().split('='))
        .find(([key]) => key === name)

    return found ? decodeURIComponent(found[1]) : null
}

/*
  Start a login: record the session, then hand the browser its ticket.

  In:  res   the Express response, so the cookie can be attached
       user  the User document logging in
  Out: Promise<void>

  The id is 32 random bytes — long enough that guessing one is hopeless, and it
  carries no information about the user by itself.
*/
export const startSession = async (res, user) => {
    const id = randomBytes(ID_BYTES).toString('base64url')

    await Session.create({
        _id: id,
        user: user._id,
        expiresAt: new Date(Date.now() + LIFETIME_DAYS * 24 * 60 * 60 * 1000),
    })

    res.cookie(COOKIE, id, cookieOptions())
}

/*
  Who is making this request?

  In:  req  the Express request
  Out: Promise<User | null>, null when there is no cookie, no matching session,
       or the account has since been deleted.

  Expired sessions are removed by Mongo itself, so a stale id simply finds
  nothing here.
*/
export const currentUser = async (req) => {
    const id = readCookie(req.headers.cookie, COOKIE)
    if (!id) return null

    const session = await Session.findById(id).populate('user')

    return session?.user ?? null
}

/*
  End a login.

  In:  req, res
  Out: Promise<void>

  Deletes the record first, so the ticket is dead even if the browser keeps a
  copy of the cookie, then clears the cookie for tidiness.
*/
export const endSession = async (req, res) => {
    const id = readCookie(req.headers.cookie, COOKIE)
    if (id) await Session.findByIdAndDelete(id)

    res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined })
}
