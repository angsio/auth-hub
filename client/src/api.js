// (path: string, body: object) -> Promise<{ user }>
const post = async (path, body) => {
    const response = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error ?? 'Something went wrong.')

    return data
}

// (email: string, password: string) -> Promise<{ user }>
export const signup = (email, password) => post('/auth/signup', { email, password })

// (email: string, password: string) -> Promise<{ user }>
export const login = (email, password) => post('/auth/login', { email, password })
