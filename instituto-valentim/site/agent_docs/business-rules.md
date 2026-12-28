# Business Rules & Domain Knowledge

<!--
SETUP NOTE FOR AI: Fill this from the interview — ask specifically "what
are the business rules this codebase must never violate?" Real examples,
not generic filler. This is usually the single most valuable file in the
whole setup, because it's context a fresh AI session has no way to infer
from reading code alone. Delete this note when done.
-->

[The critical business logic this project must always respect — rules
that, if violated, cause a real problem: financial, legal, data
integrity, or user trust.

Examples of the kind of thing that belongs here:
- "A subscription can never be downgraded mid-cycle without prorating."
- "Orders below $X require manual review before fulfillment."
- "User email must be unique across tenants, not just within one."

If the project genuinely has no domain rules yet (brand-new prototype),
say so explicitly rather than leaving this file looking unfinished.]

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

