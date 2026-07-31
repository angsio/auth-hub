const HOME = 'https://frangiclave.com'
const DOMAIN = 'frangiclave.com'

/*
  Where to send someone once they are signed in.

  In:  search  the page's query string, e.g. "?next=https://tasks.frangiclave.com"
  Out: string, an absolute URL that is definitely ours. Anything else is
       discarded in favour of the hub.

  This check is the whole point of the file. Without it, a link like
  /login?next=https://evil.example would send someone who has just typed their
  password onto a page an attacker controls. That is an "open redirect", and a very
  common way real login pages get abused. Only https on frangiclave.com or one
  of its subdomains is allowed through.
*/
export const nextDestination = (search) => {
    const asked = new URLSearchParams(search).get('next')
    if (!asked) return HOME

    try {
        const url = new URL(asked)

        // Local development: the apps run on http://localhost:<port>.
        if (import.meta.env.DEV && url.hostname === 'localhost') return url.href

        const ours = url.hostname === DOMAIN || url.hostname.endsWith(`.${DOMAIN}`)
        if (url.protocol === 'https:' && ours) return url.href
    } catch {
        // Not a URL at all, so fall through.
    }

    return HOME
}

// (destination: string) -> string, just the host, to show the user where they
// are about to be sent back to.
export const destinationName = (destination) => new URL(destination).host
