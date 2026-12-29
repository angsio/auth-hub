import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema({
    _id: { type: String },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
}, { timestamps: true, _id: false })

export const Session = mongoose.model('Session', sessionSchema)
