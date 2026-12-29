export class ApiError extends Error {
    constructor(statusCode, message) {
        super(message)
        this.statusCode = statusCode
    }
}

// Express error handler mapping ApiError, duplicate keys (409), and validation errors (400).
// eslint-disable-next-line no-unused-vars
export const errorHandler = (error, req, res, next) => {
    if (error instanceof ApiError) {
        return res.status(error.statusCode).json({ error: error.message })
    }
    if (error.code === 11000) {
        return res.status(409).json({ error: 'That email is already registered.' })
    }
    if (error.name === 'ValidationError') {
        return res.status(400).json({ error: error.message })
    }

    console.error(error)
    return res.status(500).json({ error: 'Something went wrong.' })
}
