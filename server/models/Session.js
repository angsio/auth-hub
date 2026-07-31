import mongoose from 'mongoose'

/*
  One active login. The browser holds only `_id`; everything else lives here,
  which is what makes a logout instant — delete the row and the ticket is dead.

    _id       the random string in the cookie (not a Mongo ObjectId)
    user      who it belongs to
    expiresAt when it stops working

  The index on expiresAt has expireAfterSeconds: 0, so Mongo deletes each
  session by itself once that moment passes. No cleanup job to remember.
*/
const sessionSchema = new mongoose.Schema({
    _id: { type: String },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
}, { timestamps: true, _id: false })

export const Session = mongoose.model('Session', sessionSchema)
