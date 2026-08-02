import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'

import { authRouter } from './routes/auth.js'
import { errorHandler } from './errors.js'

const app = express()
const PORT = process.env.PORT || 5002

// nginx sits in front of this service, so the socket address is always the
// proxy's. Trusting one hop makes req.ip the address nginx forwarded instead.
// A number, not `true`: trusting everything would let a caller name their own
// address in X-Forwarded-For and sidestep every limit below.
app.set('trust proxy', 1)

// Cookies only travel cross-origin when the server names the exact origins it
// trusts and allows credentials, a wildcard is refused by browsers here. This
// is also what stops any other website calling this API as your logged-in user.
const ORIGINS = (process.env.ALLOWED_ORIGINS ?? '').split(',').map(origin => origin.trim()).filter(Boolean)

app.use(cors({ origin: ORIGINS, credentials: true }))
app.use(express.json())

mongoose.connect(process.env.MONGODB_URI, { dbName: 'frangiclave-auth' })
    .then(() => console.log('Connected successfully.'))
    .catch(err => console.error('Failed to connect:', err))

app.use('/auth', authRouter)

app.use(errorHandler)

app.listen(PORT, () => {
    console.log(`Auth service running on port ${PORT}`)
})
