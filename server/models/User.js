import mongoose from 'mongoose'

/*
  One account, shared by every app on the domain.

    email      lowercased and unique — the identity
    password   the "salt:hash" from passwords.js, never the password itself
    apps       which subdomains this account may use. Empty means all of them,
               so today nobody is locked out; fill it in to restrict an account
               to particular apps later.

  `select: false` on password means a plain findOne never loads it. You have to
  ask for it on purpose (.select('+password')), so it cannot be returned to a
  client by accident.
*/
const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    apps: { type: [String], default: [] },
}, { timestamps: true })

// What every app is allowed to know about a user. Never the password.
userSchema.methods.publicProfile = function () {
    return { id: this._id, email: this.email, apps: this.apps }
}

export const User = mongoose.model('User', userSchema)
