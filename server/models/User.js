import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    apps: { type: [String], default: [] },
}, { timestamps: true })

// () -> { id, email, apps }, safe user payload without password hash
userSchema.methods.publicProfile = function () {
    return { id: this._id, email: this.email, apps: this.apps }
}

export const User = mongoose.model('User', userSchema)
