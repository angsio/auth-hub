# Auth Hub

One account for every app on frangiclave.com. Sign in once and every subdomain
knows who you are, without any of them handling a password.

<!--
  Screenshot goes here. The sign-in form is the whole UI, so one capture does it:
      ![Sign in](docs/signin.png)
-->

Live at [auth.frangiclave.com](https://auth.frangiclave.com). It is the service
[task-app](https://github.com/angsio/task-app) and the
[hub](https://github.com/angsio/hub) both ask about their visitors.

## Stack

Express 5 · Mongoose 9 · MongoDB Atlas · Node's built-in `crypto`, for scrypt,
`randomBytes` and `timingSafeEqual` · React 19 and Vite 8 for the sign-in page ·
Docker Compose and nginx on a Raspberry Pi 4B.

## The Cookie Is Scoped To The Parent Domain

This is the whole trick, and it is one line of configuration. The session cookie
is set with `domain: .frangiclave.com`, and the leading dot means the browser
sends it to frangiclave.com and to every `*.frangiclave.com` — the ones that
exist now and the ones that do not exist yet. Nothing has to be passed between
the apps. No token is minted, no redirect dance, no shared secret. Adding a
fourth app means pointing it at this service and nothing else.

The alternative was a signed token each app verifies for itself. That spreads
the verifying logic, and the signing key, into every app, and it makes logout a
problem you have to invent an answer for. Here sessions are opaque: the cookie
holds 32 random bytes and nothing else, all state lives in one collection, and
logging out is deleting a row. A Mongo TTL index on `expiresAt` expires the rest
by itself, so there is no cleanup job to remember.

Passwords are scrypt with a random per-user salt, compared with
`timingSafeEqual` so the comparison cannot be timed. scrypt partly because it is
deliberately slow, and partly because it ships with Node — nothing native to
compile on a Pi. Login failures are deliberately vague about whether it was the
address or the password, so the endpoint cannot be used to find out who has an
account.

## What Is Not Rate Limited, And Why

`/login` allows 10 failures per 15 minutes per address and does not count
successes; `/signup` allows 5 an hour. Both key on `CF-Connecting-IP`, since
Cloudflare overwrites that header and it is therefore the one address a caller
cannot claim for themselves, and IPv6 is grouped by subnet so a large allocation
is not a free pass.

`/auth/me` is deliberately not limited at all. Every other app calls it server to
server, once per request it handles, and those calls all leave one container on
the internal network. They would share a counter and trip it immediately, taking
the whole domain down under ordinary use. It is the right call and it is also the
plainest hole here: a valid session can hit `/auth/me` as fast as it likes.
Limiting it properly means keying on the session id rather than the address.

## Running Locally

```bash
cd server && npm install && npm run dev      # :5002
cd client && npm install && npm run dev      # :5173
```

`server/.env` — see `server/.env.example`, which is commented:

```
MONGODB_URI  PORT  COOKIE_DOMAIN  ALLOWED_ORIGINS  NODE_ENV
```

Leave `COOKIE_DOMAIN` blank in development so the cookie applies to localhost,
and leave `NODE_ENV` unset so `secure` stays off, because there is no HTTPS to
send it over. `server/.env.production.example` records what both become in
production.
