<!--
SETUP NOTE FOR AI: This CLAUDE.md comes pre-filled with Next.js App
Router conventions that were current as of July 2026 (Next.js 16.x,
Turbopack default, React 19.2, Node 24 LTS). Four things before you're
done:

1. VERIFY CURRENCY FIRST. Frameworks move fast. Before treating the
   Stack section below as correct, search the web for the current stable
   Next.js major version, the current Node.js LTS, and whether Turbopack
   or any config shown here has changed. If a newer version exists,
   update the Stack section to match — don't leave stale version numbers
   just because they were here already. If you don't have web access
   this session, say so explicitly, use the versions below as your best
   current default, and flag which ones the developer should verify
   manually.

2. FILL THE 5 FIELDS marked [FILL N/5] below — interview the developer
   briefly for details specific to THIS project (name, what it does,
   deploy target, etc). A template with unfilled brackets is worse than
   no template.

3. THIS SET OF FILES IS A FLOOR, NOT A CEILING. The 5 agent_docs/ files
   and 2 scoped rules included here cover what a typical Next.js project
   needs — they are not a fixed checklist. During the interview, if you
   learn something about this project that doesn't fit any existing
   file (a deploy runbook, a monorepo-specific note if this app lives
   inside one, a design-system doc), create a new file for it, same
   discipline as the rest (short, in the right layer). Conversely, if a
   file here doesn't apply yet (e.g. architecture.md has nothing real to
   say for a brand-new prototype), say so briefly in that file instead
   of padding it with generic content. Match the documentation to what
   THIS project actually needs, not to matching a fixed count.

4. MULTI-TOOL SETUP: if the developer uses a tool other than Claude Code
   (Cursor, Copilot, Windsurf, Codex, Gemini CLI), or more than one tool,
   don't just fill this file directly. Instead: create `AGENTS.md` at the
   project root containing everything from this file (Project Context,
   Stack, Commands, File Structure, Workflow Rules) — the open standard
   read natively by Cursor, Copilot, Gemini CLI, Windsurf, and Codex.
   Make this CLAUDE.md a thin wrapper: first line `@AGENTS.md` (imports
   the file above), plus only anything genuinely Claude-Code-specific
   below that. If the tool has its own scoped-rules format (e.g.
   Cursor's `.cursor/rules/*.mdc`), research the current path and create
   that too, kept thin — same content as `.claude/rules/`, not
   duplicated prose. If the developer only uses Claude Code, skip
   AGENTS.md entirely and fill this file directly.

Delete this entire comment block and all [FILL] markers when done.
-->

# Project Context

[FILL 1/5 — Project name]: **[PROJECT_NAME]**

[FILL 2/5 — 2-3 sentences: what this project does, who it's for, and
what problem it solves. Ask the developer if they don't say upfront.]

# Stack

- **Framework:** Next.js 16 (App Router, Turbopack as default bundler)
- **Runtime:** Node.js 24 LTS
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **ORM/Database:** Prisma + PostgreSQL (swap if the project uses Drizzle or another — ask during setup)
- **Deploy:** Vercel
- **React:** 19.2 (Server Components by default; Client Components only when you need browser interactivity/state)

# Commands

```
# Install
npm install

# Run dev (Turbopack is already the default in next dev)
npm run dev

# Test
npm run test

# Lint + typecheck
npm run lint && npx tsc --noEmit

# Build
npm run build
```

# File Structure

```
app/                  # App Router — routes, layouts, route handlers
  (routes)/           # Route groups that don't affect the URL
  api/                 # Route Handlers (replace Pages Router API Routes)
  layout.tsx           # Root layout
components/           # Reusable React components
  ui/                  # Pure UI components (no business logic)
lib/                   # Utility functions, clients (Prisma, etc.)
prisma/                # schema.prisma + migrations
public/                # Static assets
[FILL 3/5 — project-specific folders that don't follow the pattern
above, if any (e.g. a domain modules folder, a jobs directory, etc.)]
```

# Workflow Rules

- Components are Server Components by default. Only add `"use client"` when the component genuinely needs state, effects, or browser APIs — not out of habit.
- All data mutation goes through Server Actions or Route Handlers, never a direct client-side fetch for logic that should live on the server.
- Cache is explicit in Next.js 16 (Cache Components) — don't assume a response is cached; declare the caching intent in code.
- Run lint + typecheck before considering any task done.
- Turbopack build errors usually point to legacy webpack config — if you hit a strange bundler error, check first whether it's a dependency with custom webpack config.

# Deeper Context (read when relevant)

- Business rules and domain logic: @agent_docs/business-rules.md
- Security practices for this project: @agent_docs/security.md
- Testing strategy, code review culture, performance philosophy: @agent_docs/engineering-standards.md
- Architecture decisions (dependency direction, Server/Client boundary, feature structure): @agent_docs/architecture.md
- Tooling and workflows specific to this stack: @agent_docs/productivity.md
- Common stack pitfalls and 2026 gotchas: @agent_docs/gotchas.md
- Path-scoped conventions (components, API routes/data layer): see `.claude/rules/`

# Keeping This File Current

This is a living system, not a one-time setup artifact. If you encounter
something during real work that should be a permanent rule — a business
rule, a security constraint, an architectural decision, a mistake worth
never repeating — don't just apply it silently. Ask whether it should be
added, and add it to the right file above (not dumped into this one).

# Response Language

Always respond in Brazilian Portuguese, regardless of the language used in the prompt.

[FILL 4/5 — deploy: which Vercel account/project, domain, environments (staging/preview/production)?]

[FILL 5/5 — main critical business rule (1-2 lines here as a summary; full detail goes in agent_docs/business-rules.md)]

<!-- Setup Note: delete this comment block and all [FILL] markers once the interview is done. -->
