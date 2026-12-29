const HOME = 'https://frangiclave.com'
const DOMAIN = 'frangiclave.com'

// (search: string) -> string, validates ?next is an https frangiclave.com URL (or localhost in dev)
export const nextDestination = (search) => {
    const asked = new URLSearchParams(search).get('next')
    if (!asked) return HOME

    try {
        const url = new URL(asked)

        if (import.meta.env.DEV && url.hostname === 'localhost') return url.href

        const ours = url.hostname === DOMAIN || url.hostname.endsWith(`.${DOMAIN}`)
        if (url.protocol === 'https:' && ours) return url.href
    } catch {
        // Invalid URL falls back to HOME.
    }

    return HOME
}

// (destination: string) -> string, host portion of the redirect URL
export const destinationName = (destination) => new URL(destination).host
