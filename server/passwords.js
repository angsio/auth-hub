import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)

const KEY_BYTES = 64
const SALT_BYTES = 16

/*
  Scramble a password for storage. We never keep the password itself, so a copy
  of the database does not hand anyone their account.

  In:  password  string
  Out: Promise<string>, "salt:hash" — the salt is random per user and stored
       alongside, so two people with the same password get different hashes.

  scrypt is deliberately slow, which is what makes guessing at scale expensive.
  It ships with Node, so there is no native module to compile on the Pi.
*/
export const hashPassword = async (password) => {
    const salt = randomBytes(SALT_BYTES).toString('hex')
    const key = await derive(password, salt, KEY_BYTES)

    return `${salt}:${key.toString('hex')}`
}

/*
  Check a password against a stored hash.

  In:  password  string, what was just typed
       stored    string, the "salt:hash" from the user record
  Out: Promise<boolean>

  Compares with timingSafeEqual rather than ===, so an attacker cannot learn how
  much of the hash they got right by measuring how long the answer took.
*/
export const verifyPassword = async (password, stored) => {
    const [salt, hash] = stored.split(':')
    if (!salt || !hash) return false

    const expected = Buffer.from(hash, 'hex')
    const actual = await derive(password, salt, expected.length)

    return timingSafeEqual(expected, actual)
}
