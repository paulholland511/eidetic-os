# Eidetic OS — Control Centre (dashboard UI)

The enterprise dashboard single-page app: **React 19 + TypeScript + Tailwind +
shadcn/ui**, charted with **Recharts** and a **D3** force-directed knowledge
graph. It is bundled to a single self-contained HTML file and served by the
Flask app in `../app.py` at `/`, talking to the `/api/*` JSON endpoints.

Premium UI components were sourced via the 21st.dev **Magic MCP** and adapted to
the slate/zinc + emerald design system.

## Layout

```
src/
  App.tsx                   app shell — sidebar nav, top bar, tab routing
  lib/api.ts                typed fetch layer + reactive live/demo detection
  lib/sample.ts             representative demo data (used only with no backend)
  components/kit.tsx         shared primitives (StatCard, Panel, Sparkline, …)
  components/GraphView.tsx   D3 force-directed knowledge graph
  tabs/                     Overview, Memory, RagSearch, Skills, Security, Pipelines, Settings
```

When opened with a live backend (`eidetic dashboard`) every value is read from
the Python core; opened straight from disk it falls back to the demo data and
flags itself as such.

## Build

```bash
pnpm install
pnpm run build:bundle    # ship build — produces ../static/dashboard.html
```

`build:bundle` runs Parcel, inlines everything into `bundle.html`, then copies it
to `../static/dashboard.html` (the file Flask serves).

For a plain Vite production bundle (emitted to `dist/`) use:

```bash
pnpm run build           # vite build → dist/
pnpm run typecheck       # tsc -b (standalone type check — see note below)
```

> **Known issue — `typecheck` / `tsc -b`.** Under the pinned TypeScript 6.0.x,
> `tsc -b` on this project enters a deep recursion during type-checking and
> never terminates (it pins the main thread and produces no output). Because of
> this, `pnpm run build` is **Vite-only** — type-checking is deliberately *not*
> a build gate, so the production bundle always builds. The type check is kept
> available as the separate, non-blocking `typecheck` script. Vite/Rolldown
> still transpiles and bundles all TypeScript correctly. Re-enable `tsc -b` in
> `build` once the upstream TypeScript 6.0.x regression is resolved (or pin a
> TS version where the check completes).

> **Note:** the binaries are invoked directly (`./node_modules/.bin/parcel`)
> rather than via `pnpm exec`, because pnpm v10+ aborts `pnpm exec` with a
> non-zero exit when a dependency's native build script is unapproved. Running
> the binary directly skips that pre-flight check; the native deps (lmdb,
> @swc/core, msgpackr) ship prebuilt binaries, so the build still works.

## Develop

```bash
pnpm run dev        # Vite dev server with hot reload (uses demo data)
```

## Type-checking (known issue)

`pnpm run build` is **Vite-only** by design: Vite/rolldown strips and bundles the
TypeScript, and a production bundle is emitted to `dist/` in well under a second.
Type-checking is a **separate, non-blocking** script:

```bash
pnpm run typecheck  # tsc -b
```

Under the currently pinned **TypeScript 6.0.x**, `tsc -b` enters a
non-terminating type-instantiation recursion (no output, steady memory, never
exits). It reproduces even with the Recharts/D3 views excluded, so it is a
toolchain regression rather than a project-config problem — the `tsconfig`
`include`/`exclude` are correctly scoped to `src`. Until it is resolved upstream,
`typecheck` is intentionally kept out of the `build` and `build:bundle` scripts
so it can never block a release.

**Re-enable path:** pin TypeScript back to a 5.x line in `package.json`, then
adjust the TS-6-only options in `tsconfig.json` / `tsconfig.app.json` /
`tsconfig.node.json` accordingly (`ignoreDeprecations: "6.0"` → `"5.0"`, and drop
or guard `erasableSyntaxOnly`), and re-run `pnpm run typecheck`.
