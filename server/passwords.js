import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)

const KEY_BYTES = 64
const SALT_BYTES = 16

// (password: string) -> Promise<string>, "salt:hash" using scrypt
export const hashPassword = async (password) => {
    const salt = randomBytes(SALT_BYTES).toString('hex')
    const key = await derive(password, salt, KEY_BYTES)

    return `${salt}:${key.toString('hex')}`
}

// (password: string, stored: string) -> Promise<boolean>
export const verifyPassword = async (password, stored) => {
    const [salt, hash] = stored.split(':')
    if (!salt || !hash) return false

    const expected = Buffer.from(hash, 'hex')
    const actual = await derive(password, salt, expected.length)

    return timingSafeEqual(expected, actual)
}
