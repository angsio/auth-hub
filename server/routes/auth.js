import express from 'express'

import { User } from '../models/index.js'
import { ApiError } from '../errors.js'
import { hashPassword, verifyPassword } from '../passwords.js'
import { startSession, currentUser, endSession } from '../sessions.js'
import { loginLimiter, signupLimiter } from '../rateLimits.js'

const router = express.Router()

const MIN_PASSWORD = 8

// Deliberately vague: saying "no such email" vs "wrong password" tells a
// stranger which addresses are registered here.
const BAD_LOGIN = 'That email or password is not right.'

// POST { email, password } -> { user }, and sets the session cookie
router.post('/signup', signupLimiter, async (req, res) => {
    const { email, password } = req.body

    if (!email?.trim()) throw new ApiError(400, 'An email is required.')
    if (!password || password.length < MIN_PASSWORD) {
        throw new ApiError(400, `Use a password of at least ${MIN_PASSWORD} characters.`)
    }

    const user = await User.create({ email, password: await hashPassword(password) })
    await startSession(res, user)

    res.status(201).json({ user: user.publicProfile() })
})

// POST { email, password } -> { user }, and sets the session cookie
router.post('/login', loginLimiter, async (req, res) => {
    const { email, password } = req.body

    // password is select:false on the schema, so ask for it explicitly.
    const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+password')
    if (!user) throw new ApiError(401, BAD_LOGIN)

    const matches = await verifyPassword(password ?? '', user.password)
    if (!matches) throw new ApiError(401, BAD_LOGIN)

    await startSession(res, user)

    res.status(200).json({ user: user.publicProfile() })
})

// POST -> 204. Safe to call when already logged out.
router.post('/logout', async (req, res) => {
    await endSession(req, res)

    res.status(204).end()
})

// GET -> { user }, or 401. This is what the other apps call to identify a request.
router.get('/me', async (req, res) => {
    const user = await currentUser(req)
    if (!user) throw new ApiError(401, 'Not signed in.')

    res.status(200).json({ user: user.publicProfile() })
})

export { router as authRouter }
