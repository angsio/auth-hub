import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'

import { signup, login } from './api'
import { nextDestination, destinationName } from './next'

const styles = {
    card:      'border border-border rounded-lg bg-obsidian/70 backdrop-blur-md',
    brand:     'font-display text-2xl tracking-wide text-parchment',
    star:      'text-accent',
    heading:   'font-display text-parchment',
    sub:       'text-sm text-ash',
    label:     'font-display text-sm text-parchment-dim',
    input:     'bg-void border border-border rounded-md text-parchment transition-colors focus:border-accent focus:outline-none',
    submit:    'rounded-md border border-accent/50 bg-accent/10 font-display text-accent-bright transition-colors hover:bg-accent/20 disabled:opacity-50',
    error:     'border border-danger/40 bg-danger/10 rounded-md text-sm text-danger',
    swapText:  'text-sm text-ash',
    swapLink:  'text-accent transition-colors hover:text-accent-bright',
    reveal:    'text-ash transition-colors hover:text-parchment-dim',
    revealOn:  'text-accent transition-colors',
}

const COPY = {
    login: {
        heading: 'Welcome Back',
        action: 'Log in',
        swapText: 'No account yet?',
        swapLabel: 'Create one',
        swapTo: '/signup',
        submit: login,
    },
    signup: {
        heading: 'Create Account',
        action: 'Sign up',
        swapText: 'Already have an account?',
        swapLabel: 'Log in',
        swapTo: '/login',
        submit: signup,
    },
}

/*
  The account form, in both of its modes.

  In:  mode  'login' | 'signup'
  Out: the page. On success it leaves this app entirely, sending the browser to
       wherever ?next asked for (validated in next.js).

  One component for both modes because they differ only in wording and which
  endpoint they call. The fields, the validation and the redirect are identical.
*/
export const AuthForm = ({ mode }) => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [shown, setShown] = useState(false)
    const [error, setError] = useState(null)
    const [busy, setBusy] = useState(false)

    const { search } = useLocation()
    const copy = COPY[mode]
    const destination = nextDestination(search)

    const submit = async (event) => {
        event.preventDefault()
        if (busy) return

        setBusy(true)
        setError(null)

        try {
            await copy.submit(email, password)
            // A full page load, not a router navigation: the destination is a
            // different app on a different subdomain.
            window.location.href = destination
        } catch (failure) {
            setError(failure.message)
            setBusy(false)
        }
    }

    return (
        <main className="min-h-svh w-full flex items-center justify-center p-6">
            <div className={`w-full max-w-sm flex flex-col p-8 gap-6 ${styles.card}`}>
                <div className="flex flex-col items-center gap-1">
                    <p className={styles.brand}>
                        <span aria-hidden className={styles.star}>✦</span> Frangiclave
                    </p>
                    <h1 className={styles.heading}>{copy.heading}</h1>
                    <p className={styles.sub}>One account for every app on the domain.</p>
                </div>

                <form onSubmit={submit} className="w-full flex flex-col gap-4">
                    <label className="w-full flex flex-col gap-1">
                        <span className={styles.label}>Email</span>
                        <input
                            type="email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            required
                            autoComplete="email"
                            autoFocus
                            className={`w-full px-3 py-2 ${styles.input}`}
                        />
                    </label>

                    <label className="w-full flex flex-col gap-1">
                        <span className={styles.label}>Password</span>
                        <div className={`w-full flex items-center px-3 gap-2 ${styles.input}`}>
                            <input
                                type={shown ? 'text' : 'password'}
                                value={password}
                                onChange={event => setPassword(event.target.value)}
                                required
                                minLength={mode === 'signup' ? 10 : undefined}
                                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                                className="w-full flex-1 min-w-0 py-2 bg-transparent focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setShown(seen => !seen)}
                                title={shown ? 'Hide password' : 'Show password'}
                                aria-label={shown ? 'Hide password' : 'Show password'}
                                aria-pressed={shown}
                                className={`shrink-0 ${shown ? styles.revealOn : styles.reveal}`}
                            >
                                <FontAwesomeIcon icon={shown ? faEye : faEyeSlash} />
                            </button>
                        </div>
                        {mode === 'signup' && (
                            <span className={styles.sub}>At least 10 characters.</span>
                        )}
                    </label>

                    {error && <p className={`w-full p-3 ${styles.error}`}>{error}</p>}

                    <button
                        type="submit"
                        disabled={busy}
                        className={`w-full px-4 py-2 ${styles.submit}`}
                    >
                        {busy ? 'One moment...' : copy.action}
                    </button>
                </form>

                <p className={`text-center ${styles.swapText}`}>
                    {copy.swapText}{' '}
                    <Link to={{ pathname: copy.swapTo, search }} className={styles.swapLink}>
                        {copy.swapLabel}
                    </Link>
                </p>

                <p className={`text-center ${styles.sub}`}>
                    You will be returned to {destinationName(destination)}.
                </p>
            </div>
        </main>
    )
}
