<p align="center">
<img src="docs/hero.webp" width="100%" alt="Carlos López Parga: I turn manual operations into automated systems. Tangled threads enter a network and come out in order.">
</p>

Next.js 16 (App Router, Cache Components), TypeScript, Tailwind 4, WebGL, the Anthropic SDK and sharp; v1 also uses three.js, GSAP (one demo), Motion (⌘K) and Lenis. Fonts: Chakra Petch, IBM Plex Sans and IBM Plex Mono.

Bilingual: English at `/` and Spanish at `/es`. Approved and pending decisions are in [`DECISIONS.md`](DECISIONS.md); how to use the visual system, in [`DESIGN.md`](DESIGN.md).

## Two versions

The site has two complete, independent versions that share the same content.

| | Where | What it is |
| --- | --- | --- |
| **v1** | the front page: `/` and `/es` | A 3D point cloud, dark by default with a light theme on the toggle |
| **v2** | `/v2` and `/es/v2` | Its sober, corporate evolution, in black and white: the dots become threads, every job and every project has its own 3D figure, and each stage lends it two colours. The front page is a whole portfolio (who I am, experience, education, how I work, a window with six projects, skills, volunteering, notes and contact) and every part opens a page of its own: all the projects, each with something to try, and all the demos together; a one-minute version that plays by itself; one page for each kind of job; a page that reads a job posting and says where I fit; the projects by the problem they solve, to tick yours and write to me with it; the questions I would get in an interview, answered; a dossier that turns the projects you pick into a PDF, one sheet each; a card with a QR code; short notes; the CV on one page; and an agent that also answers with the AI off |

[![v1 on the left, v2 on the right: hero, experience, projects and contact](docs/v2/muestras/v1-v2.jpg)](docs/v2/README.md)

`SITE_VERSION` in [`lib/site.ts`](lib/site.ts) says which one answers at `/`; switching either way is that one word. How v2 works: [`docs/v2/README.md`](docs/v2/README.md). How to go back: [`docs/v2/VOLVER-ATRAS.md`](docs/v2/VOLVER-ATRAS.md). The rest of this file is common to both unless it says otherwise.

## v1, section by section

Hero (a neural network drawn as a point cloud, which goes on to form gears in experience, an open book in education, a funnel, a pipeline and a bar chart in how I work, and a globe in contact), right now, experience, education, how I work (three steps that advance by themselves, each with its figure), projects (a showcase: the featured project with its formats on a video stage, two large cards and a grid; each card links to its repository and site and opens its case, with figures and demo, in a dialog), skills (a network in three layers, in 3D), volunteering (a row of cards) and contact.

The points' physics (how the cursor stirs them, the spring that brings them back, the drift) is tuned in `lib/particle-config.ts`; open the site with `?tune=1` for a panel of sliders and a button that copies the values.

## Run it

Node 20.9 or later (`check:agent`, `check:fit` and `check:data` need 22.18 or later).

```bash
npm install
npm run dev           # http://localhost:3000
npm run build         # production build (also type-checks)
npm start             # serves the production build on http://localhost:3000
npm run lint
npx tsc --noEmit      # type-check only
npm run todos         # lists every TODO still missing in content/profile.ts
npm run contenido     # reads the texts of contenido/ (install, build and the checks do it by themselves)
npm run check:contenido  # checks what it says when one of those texts has a mistake; no network, no keys
npm run check:agent   # checks the agent's prompt, request limits and UI whitelist; no network, no keys
npm run check:fit     # checks how a pasted job posting is read (lib/fit.ts); no network, no keys
npm run check:data    # checks that both languages of v2 say the same, and that every figure in a summary has a source; no network, no keys
npm run check         # goes over v2 in a real browser; needs a running build (scripts/v2/check.mjs)
npm run check:safari  # the same site in the Safari of this Mac (scripts/v2/safari.mjs)
npm run proyecto      # makes the images a project card is missing (scripts/v2/render.mjs)
npm run check:palettes  # checks the six palettes of /paletas (tokens, generated CSS, AA contrast); --md prints the table
```

## Edit the content

- **Profile:** contact, headline, availability, languages, jobs, studies and volunteering are text files in [`contenido/`](contenido/README.md) (`perfil.md`, `trabajos.md`, `estudios.md`, `voluntariado.md`), shared by both versions; the rest of v2's home is in `portada.md`. **`content/profile.ts`** reads them and adds the rest: logos and colours, the skills and the cards of v1's projects, with both languages side by side (`{ en, es }`). It mirrors the CV, which is the source of truth: when the CV changes, update both. Unknown data is a string starting with `TODO:`. It is never shown, and the sentence, metric or card simply disappears until you fill it in.
- **Projects, kinds of job and notes (v2):** one text file each in [`contenido/`](contenido/README.md), in Markdown, together with the interview questions, the scenes of «In one minute» and what people say about Carlos. The gallery, the filters, every page and what the agent knows come from there. How to change or add one from the GitHub website, without touching code: [`contenido/README.md`](contenido/README.md) (Spanish). Push the card to a branch and a robot adds its images ([`imagenes.yml`](.github/workflows/imagenes.yml)); in the pull request, another one checks the code, the agent and every page of v2 in a browser ([`comprobar.yml`](.github/workflows/comprobar.yml)).
- **What a job posting can ask for (v2's «Do I fit your opening?»):** `content/fit.ts`: each topic, the words postings use for it and where it shows on the site. After editing it, `npm run check:fit`.
- **CV:** `public/cv/CV_Carlos_Lopez_Parga.pdf` (English). Every «Download CV» button and the agent's `download_cv` tool download this file. To update it, upload a new PDF with the same name. v2 also has the CV as a page, in both languages, built from the profile (`/v2/cv`, `/es/v2/cv`).
- **Interface copy:** buttons, labels and agent messages are in `lib/copy.ts`.
- **Agent instructions:** built from the profile in `lib/agent/system-prompt.ts`. When the AI is off or cannot be reached, v2 answers from the site's own data (`lib/agent/local.ts`) and says so.

## Logos, photos and demos

- `public/logos/`: company and school logos. Expected names are in [`public/logos/README.md`](public/logos/README.md). If a file is missing, a monogram is shown. The logo also sets the card's brand colour, which is read from the file at build time.
- `public/media/<section>/<id>/`: photos and videos for each experience, education, project and volunteering card. Files are detected at build time, sorted by name (`01-`, `02-`…) and shown as a thumbnail strip that opens in a lightbox. Captions and external videos (YouTube, Vimeo, Vercel Blob) go in `media` in `content/profile.ts`. Full guide, including how to upload from the GitHub website: [`public/media/README.md`](public/media/README.md).
- `public/media/education/` and `public/media/volunteering/` (the folders themselves, not a card's folder): a video, or photos, shown very faint and grey behind the whole section. Nothing there, no backdrop.
- `public/media/projects/<id>/`: what the top of a project card shows, set by `showcase` in `content/profile.ts`: a format's clip and poster (`formats/<format>.mp4` and `.poster.webp`), a short muted loop (`loop.mp4` and `loop.poster.jpg`) or a film's poster (`film.poster.webp`, the film itself is served from the project's site). Projects without one show their scene drawn in code (`components/projects/loops/`, from `scripts/loops/`). Details in [`public/media/README.md`](public/media/README.md).
- `public/photos/`: the portrait and the n8n screenshot. Details in [`public/photos/README.md`](public/photos/README.md). If a file is missing, it is left out.
- `content/demos/job-hunt-copilot.txt`: a real CLI run, replayed as an animated terminal. The format is in [`content/demos/README.md`](content/demos/README.md).

## Environment variables (Vercel → Settings → Environment Variables)

| Variable | What for | If missing |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | "Ask my agent" (server only) | the agent answers offline and points to email |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (or Vercel KV's `KV_REST_API_URL` + `KV_REST_API_TOKEN`) | limits shared by every instance: 12 questions / 10 min and 60 / day per IP, plus the daily cap | the same limits, kept **in memory, per instance** (each serverless instance counts on its own and starts at zero), so they are a backstop, not exact |
| `AGENT_DAILY_CAP` | questions the agent answers per UTC day, for everyone (then it replies offline and gives the email) | 300 |
| `NEXT_PUBLIC_BOOKING_URL` | "Book 15 min": the public page of a Google Calendar appointment schedule (any `https://` URL), opened in a new tab | every booking button is hidden, and the agent has no `open_booking` |
| `NEXT_PUBLIC_SITE_URL` | canonical URL for metadata and OG | the Vercel production domain |

Vercel Web Analytics and Speed Insights (`@vercel/analytics`, `@vercel/speed-insights`, in the layout of each version) need no keys: turn them on in the Vercel project (Analytics and Speed Insights tabs → Enable). Until then their scripts are not served and nothing is measured.

`VERCEL_PROJECT_PRODUCTION_URL` is set by Vercel itself; it is the fallback for `NEXT_PUBLIC_SITE_URL`. `NEXT_PUBLIC_*` values are fixed at build time, so redeploy after changing them. No values in the repo: `.env*` is git-ignored.

## Palettes (`/paletas`)

`/paletas` is an internal page (Spanish only, linked from nowhere, always `noindex`) that paints the same sample content in six candidate palettes, so one can be chosen. A link opens a given one: `/paletas?paleta=teal` (or its letter, `?paleta=c`), plus `&modo=claro` or `&modo=oscuro` for the other theme. The palettes live in [`lib/paletas.ts`](lib/paletas.ts); the site uses the one `SITE_PALETTE` names there: today `"noche"` (D · Azul noche); `null` goes back to the original colours of `app/globals.css`.

## Endpoints

- `POST /api/chat`: the agent. It streams NDJSON and only uses UI tools from the whitelist.

## Status: not launched (noindex)

`LAUNCHED = false` in [`lib/site.ts`](lib/site.ts), so nothing is indexable:
- `robots.txt` disallows everything;
- every page has `noindex` and every response carries `X-Robots-Tag: noindex` (`/paletas` keeps both after launch);
- there is no sitemap (`/sitemap.xml` is a 404 locally; Vercel serves that same response with status 200, which is harmless while everything is `noindex`).

Launching means setting `LAUNCHED = true`, and only that, once the blockers are cleared. What the switch changes, the open blockers, the exact steps in order and how to roll back are in [`LAUNCH.md`](LAUNCH.md).

## Deploy on Vercel

Import the repo in Vercel. Use the Next.js framework preset with no extra settings, and set the production branch to `main`.
