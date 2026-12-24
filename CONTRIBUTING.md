# Contributing

Appica UI is developed in-house, and we're not accepting feature pull requests at this time. That said, your input genuinely helps the project:

- **Bug reports** are very welcome - please [open an issue](https://github.com/appica-dev/appica-ui/issues) - a small code example that shows the problem helps us fix it much faster.
- **Small fixes** (typos, docs, obvious one-line bugs) are fine as PRs.
- For anything larger, **open an issue first** so we can discuss it before you invest time - unsolicited feature PRs will likely be closed.

## Working on a fix or reproducing an issue locally

### Prerequisites

- Node.js `^22.22.2 || ^24.15.0 || >=26`
- [pnpm](https://pnpm.io) >= 11 (`npm install -g pnpm`); the exact version is pinned in `packageManager`

### Setup and common commands

```sh
pnpm install

pnpm build          # build the package
pnpm dev            # rebuild on every change
pnpm test
pnpm typecheck
pnpm lint
pnpm format         # format the codebase with Prettier
pnpm pack:local     # build, then pack a tarball to try in another project
```

## Testing your change visually

Run the playground, a small Vite app wired directly to the library source:

```sh
pnpm playground
```

It serves at `localhost:5173` with hot reload: edit anything under `src` and the browser updates instantly (no build step needed). Use `playground/src/app.tsx` as your scratch page - drop in the component you're fixing and reproduce the issue there. Import components from the package root (`import { Button } from '@appica/ui-react'`); subpath imports aren't wired up in the playground.

### Repo layout

| Path                     | What it holds                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `src`                    | The library: React 19 + [Base UI](https://base-ui.com) + [Motion](https://motion.dev) + Tailwind CSS v4 |
| `styles.css`             | The design tokens                                                                                       |
| `playground`             | The scratch app above                                                                                   |
| `skills/appica-ui-react` | The [agent skill](https://appica.dev/ui/docs/skill) people install into their own projects              |

Component conventions (folder layout, exports wiring, testing expectations) are documented in [AGENTS.md](AGENTS.md). Note that `src/index.ts` and the package.json `exports` map are generated - run `pnpm sync-exports` instead of editing them by hand.

## Releasing

Releases are tagged `vX.Y.Z` (tags up to 1.6.0 use the older `react@X.Y.Z` form). The release notes live in [CHANGELOG.md](CHANGELOG.md).
