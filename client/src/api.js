/*
  Talk to the auth service.

  In:  path  '/auth/login' | '/auth/signup'
       body  { email, password }
  Out: Promise<{ user }>. Throws Error(message) with the server's own wording,
       which is already written to be shown to a person.

  `credentials: 'include'` is the line that matters: without it the browser
  neither stores nor sends the session cookie, and you get a successful login
  that somehow leaves you logged out.
*/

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
