# Security Practices — Next.js / App Router

Real, current risks for this stack (validated against official Next.js
2026 advisories, not a generic checklist). Adapt/expand as the project
grows.

## App Router-specific risks

- **Cache poisoning in React Server Components.** RSC responses can be
  cached incorrectly and served to the wrong user if the cache key
  doesn't correctly account for session headers/cookies. Never mark an
  authenticated route as `force-static` or with a long `revalidate`
  without confirming the cache doesn't mix data between users.
- **Middleware/Proxy bypass via dynamic route parameters or
  segment-prefetch routes.** Auth/authorization rules placed only in
  middleware can be bypassed by unforeseen path variations. Treat
  middleware as one layer of defense, not the only one — re-validate
  authorization inside the Route Handler/Server Action too.
- **XSS via misconfigured CSP nonces or `beforeInteractive` scripts with
  untrusted input.** If the project uses CSP with a nonce, confirm the
  nonce is generated per-request (not reused) and never interpolate
  user data into scripts loaded with `beforeInteractive`.
- **SSRF in routes that do WebSocket upgrades or server-side fetches
  based on user input** (proxies, webhooks, integrations). Always
  validate/allowlist the destination before the server opens an
  outbound connection based on client-supplied data.

## General practices that still apply

- Never expose an environment variable without the `NEXT_PUBLIC_` prefix
  to the client — any variable without that prefix must stay exclusively
  in Server Components/Route Handlers.
- Server Actions are public endpoints: validate input and check
  authorization inside the action, exactly as you would for an API
  route.
- Keep Next.js updated within the 16.x major — the most recent security
  fixes (cache poisoning, middleware bypass, image optimization API DoS)
  ship via patch release, not just majors.

[FILL — if the project handles sensitive data (payments, PII,
custom auth), describe the specific rules here: how tokens are stored,
whether there's multi-tenancy, etc.]

## Agent Operating Notes — Next.js 2026

### DO

- Research current Next.js, React, Node LTS, and Vercel behavior before asserting versions or migration steps.
- Run `npm run lint && npx tsc --noEmit && npm run build` before treating structural changes as done.
- Keep Server Components as the default and isolate Client Components to the smallest interactive leaf.
- Validate Server Action and Route Handler inputs with runtime schemas, not TypeScript types alone.
- Check cache behavior deliberately when data is user-specific, time-sensitive, or permission-sensitive.

### NEVER

- Never add `"use client"` at a layout/page level just to fix one interactive child.
- Never put secrets in `NEXT_PUBLIC_` variables or client components.
- Never create an internal Route Handler just so a Server Component can call it.
- Never claim a Next.js feature/version is current without checking official docs or release notes when internet is available.

### Real Commands

```bash
npm install
npm run dev
npm run lint && npx tsc --noEmit
npm run test
npm run build
```

### Failure Modes To Check

- User-specific data cached across sessions.
- Client bundle growth from misplaced client boundaries.
- Middleware auth bypass when handlers/actions do not re-check authorization.
- Turbopack build failures from webpack-only assumptions.

