import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'

import { authRouter } from './routes/auth.js'
import { errorHandler } from './errors.js'

const app = express()
const PORT = process.env.PORT || 5002

app.set('trust proxy', 1)

const ORIGINS = (process.env.ALLOWED_ORIGINS ?? '').split(',').map(origin => origin.trim()).filter(Boolean)

app.use(cors({ origin: ORIGINS, credentials: true }))
app.use(express.json())

const DB_RETRY_MS = 5000

const connectDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, { dbName: 'frangiclave-auth' })
        console.log('Connected successfully.')
    } catch (err) {
        console.error(`Failed to connect, retrying in ${DB_RETRY_MS / 1000}s:`, err.message)
        setTimeout(connectDatabase, DB_RETRY_MS)
    }
}

connectDatabase()

const health = async (_req, res) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ ok: false, db: 'disconnected', uptimeSec: Math.floor(process.uptime()) })
    }

    const started = Date.now()
    try {
        await mongoose.connection.db.admin().ping()
        res.status(200).json({ ok: true, db: 'connected', dbMs: Date.now() - started, uptimeSec: Math.floor(process.uptime()) })
    } catch {
        res.status(503).json({ ok: false, db: 'unreachable', uptimeSec: Math.floor(process.uptime()) })
    }
}

app.get('/health', health)
app.get('/auth/health', health)

app.use('/auth', authRouter)

app.use(errorHandler)

app.listen(PORT, () => {
    console.log(`Auth service running on port ${PORT} (${process.env.NODE_ENV ?? 'development'})`)
})
