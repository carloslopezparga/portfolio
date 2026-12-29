<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## This repository

- Two versions of the site live side by side: the current front page (`app/[lang]`) and the new one under `/v2` (`app/v2/[lang]`). `SITE_VERSION` in `lib/site.ts` says which one is the front page; `LAUNCHED` keeps the site out of search engines. Neither changes without Carlos.
- The texts of v2 live in [`contenido/`](contenido/README.md), in Markdown (Spanish, with the English below as a quote). `scripts/contenido` turns them into `content/generado/`, which is git-ignored: run `npm run contenido` after a pull or a change (install, build, lint and the checks do it by themselves). Never edit `content/generado/`.
- To add a project or bring one up to date, follow [`contenido/README.md`](contenido/README.md) (or `/proyecto` in Claude Code). It is one file per project; everything else comes from it. Pictures, screenshots and demos: [`docs/v2/PROYECTOS.md`](docs/v2/PROYECTOS.md).
- Before merging: `npm run check:contenido`, `npm run lint`, `npm run check:agent`, `npm run check:fit`, `npm run check:data`, and `npm run check` against a running build. `.github/workflows/comprobar.yml` runs the same on every pull request.
