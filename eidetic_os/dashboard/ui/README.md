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
pnpm run build           # tsc -b && vite build → dist/  (type-checked)
pnpm run build:fast      # vite build only — skips the type check
pnpm run typecheck       # tsc -b on its own (~2 s)
pnpm run lint            # eslint .
```

> **Note:** the binaries are invoked directly (`./node_modules/.bin/parcel`)
> rather than via `pnpm exec`, because pnpm v10+ aborts `pnpm exec` with a
> non-zero exit when a dependency's native build script is unapproved. Running
> the binary directly skips that pre-flight check; the native deps (lmdb,
> @swc/core, msgpackr) ship prebuilt binaries, so the build still works.

## Develop

```bash
pnpm run dev        # Vite dev server with hot reload (uses demo data)
```

## Troubleshooting: `tsc` / builds "hang" in an iCloud-synced checkout

If this repo lives under `~/Documents` or `~/Desktop` with **iCloud Drive
"Optimise Mac Storage"** enabled, macOS evicts rarely-read files — including the
~4,800 `.d.ts` files in `node_modules` — to cloud-only placeholders. `tsc` reads
every one of them, and each read blocks while iCloud downloads it, so the type
check *appears* to hang at ~0% CPU with no output. (It is not a TypeScript bug:
on a local disk `tsc -b` completes in about two seconds with zero errors on the
pinned TypeScript 6.0.x.) Check with:

```bash
ls -lO node_modules/.pnpm/typescript@*/node_modules/typescript/lib/lib.dom.d.ts
# "dataless" in the flags column = evicted to iCloud
```

Fixes, best first:

1. Keep the checkout outside iCloud-synced folders (e.g. `~/code/eidetic-os`).
2. Exclude `node_modules` from sync: iCloud skips anything named `*.nosync`, so
   `mv node_modules node_modules.nosync && ln -s node_modules.nosync node_modules`.
3. Force a download of the evicted files before building:
   `find node_modules/ -type f -flags +dataless -exec cat {} + > /dev/null`.

The same eviction affects the Python `.venv` and even `.git/objects`; an
iCloud-synced `.git` can also lose its `index` file or sprout `index 2` conflict
copies. Option 1 avoids all of it.
