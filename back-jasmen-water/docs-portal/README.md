# Jasmen Water — Developer Portal

Docusaurus 3 site documenting the Jasmen Water REST API (OpenAPI) and realtime API (Socket.IO + MQTT, AsyncAPI) for web and mobile client teams.

Live: https://jasmen-water-docs.vercel.app

## Run it

```bash
cd back-jasmen-water/docs-portal
npm install
npm run start      # copies specs, then dev server on http://localhost:3000
npm run build      # copies specs, then static build → build/
npm run serve      # serve the production build locally
npm run clear      # clear Docusaurus caches
```

Node 18 or newer.

## How the specs get here

```
back-jasmen-water/
├── openapi/openapi.yaml      ← REST contract   (source of truth, owned by backend)
├── asyncapi/asyncapi.yaml    ← Realtime contract (source of truth, owned by backend)
└── docs-portal/
    ├── scripts/copy-specs.mjs   runs on prestart + prebuild
    └── static/
        ├── openapi/openapi.yaml    ← generated copy  (git-ignored)
        └── asyncapi/asyncapi.yaml  ← generated copy  (git-ignored)
```

`scripts/copy-specs.mjs` copies both files into `static/` before every `start` and `build`. If a source file is missing, it fails loudly.

**To change the API docs, edit `../openapi/openapi.yaml` or `../asyncapi/asyncapi.yaml` in the same pull request as the backend change.** Then rebuild or redeploy the portal.

### Do NOT edit under `static/`

- `static/openapi/` and `static/asyncapi/` are overwritten on every start and build, and they are git-ignored.
- Put only true static assets (images) under `static/img/`.

## Architecture

| Piece | Path | Role |
| --- | --- | --- |
| Docusaurus 3 shell | `docs-portal/` | Guides, news, architecture |
| Spec sync script | `scripts/copy-specs.mjs` | Copies backend specs into `static/` on prestart and prebuild |
| REST viewer (Scalar CDN) | `src/pages/api-reference.jsx` | Custom Scalar mount. `@scalar/docusaurus` renders an empty page after SPA navigation. |
| Realtime viewer | `src/pages/realtime.jsx` | Hand-rolled AsyncAPI viewer (js-yaml + local `$ref` resolution with a cycle guard). This avoids `@asyncapi/react-component` and its webpack polyfills. |
| Mermaid diagrams | `@docusaurus/theme-mermaid` | `mermaid` code fences in any Markdown or MDX file |
| Theme | `src/css/custom.css` | Brand blues (light and dark) and the `.diagram-frame` helper |
| Nav / IA | `docusaurus.config.js`, `sidebars.js` | Guides · News · REST API · Realtime |

Keep it lean. Don't add `@scalar/docusaurus`, `@asyncapi/react-component` or webpack polyfill plugins. The custom pages exist specifically to avoid them.

## Writing docs

- Guides: `docs/guides/`. Domain flows: `docs/guides/flows/`. Architecture: `docs/architecture/`. Client phases: `docs/client-phases/`.
- News: add `docs/news/YYYY-MM-DD-title.md`, then link it from `docs/news/overview.md` and from the News category in `sidebars.js`.
- Diagrams: wrap a `mermaid` fence in `<div className="diagram-frame">…</div>`, with blank lines around the fence.
- Never publish credentials, broker hosts or secrets. The portal is public.

## Deploy (Vercel)

The build needs `../openapi` and `../asyncapi`, so Vercel must see the backend folder, not only `docs-portal/`.

**Git integration (recommended):** import the repo into Vercel and set **Root Directory** to `back-jasmen-water/docs-portal`. Vercel clones the whole repo, so `../openapi` resolves. Settings come from `vercel.json`.

**CLI (prebuilt):**

```bash
cd back-jasmen-water/docs-portal
vercel link --yes --project jasmen-water-docs
vercel build --prod
vercel deploy --prebuilt --prod
```

`vercel build` runs locally, where `../openapi` exists. Only the built output is uploaded.
