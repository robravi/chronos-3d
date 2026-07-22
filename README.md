# Chronos 3D — Luxury Watch Collection & Configurator

A production-grade, real-time 3D e-commerce experience: a **collection page** of eight curated editions (`/`) flowing into a **3D configurator** (`/atelier`) — case metal, bezel, dial, markers, strap — with live server-verified pricing, cinematic camera work, and a shareable URL for every configuration.

The listing costs almost nothing architecturally because **the URL is the configuration**: each collection card is a name, a pre-rendered still, and a deep link like `/atelier?case=roseGold&dial=opalineWhite&…`. Cards are rendered by `web/scripts/render-editions.mjs` through the atelier's `?studio=1` mode (bare stage, reduced-motion emulated for deterministic frames) — no photography, no second 3D pipeline.

**Every part of the watch is procedural.** There is no downloaded 3D asset: the case is a lathe profile, the fluted bezel is 96 alternating mirror facets, the Roman numerals are built from metal bars, the sunburst dial's highlight sweeps because of a generated radial anisotropy map. Total 3D asset weight: **0 KB**.

![Rose gold with Roman numerals](docs/screenshots/rosegold-roman.png)

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict |
| 3D | Three.js + React Three Fiber v9, drei, @react-three/postprocessing |
| Client state | Zustand (configuration, camera focus) |
| Server state | TanStack Query v5 (catalog, quotes, reservations) |
| Animation | Framer Motion (`motion`) — one vocabulary for DOM **and** canvas |
| Styling | Tailwind CSS v4 |
| API | ASP.NET Core minimal API (.NET 10) + xUnit |
| Hosting | Vercel (web) + Azure App Service F1 (api) |

## Architecture

```mermaid
flowchart LR
    subgraph Client
        UI[Configurator UI<br/>Tailwind + Motion] -->|setOption| Z[(Zustand store<br/>client state)]
        Z --> R3F[R3F Canvas<br/>procedural watch]
        Z <-->|hydrate / mirror| URL[URL query string]
        UI --> TQ[TanStack Query<br/>server state]
        R3F -->|click part| Z
    end
    subgraph "Azure App Service (.NET 10)"
        TQ -->|GET /api/catalog| API[Chronos.Api]
        TQ -->|POST /api/quote| API
        TQ -->|POST /api/cart| API
        API --> CAT[(catalog.json<br/>single source of truth)]
    end
```

**State split** — the interview-grade decision in this codebase:

- **Zustand owns client state**: the current configuration and camera focus. The 2D panel and the 3D canvas both subscribe to the same store; neither knows the other exists.
- **TanStack Query owns server state**: catalog, authoritative quotes (keyed on the whole config object, `keepPreviousData` so totals never flash), and the reservation mutation.
- **The URL is the share model**: config hydrates from the query string on load and mirrors back via debounced `replaceState`. A configuration *is* a link.
- **The server is the price authority**: the client's catalog gives instant optimistic totals; `/api/quote` re-validates and re-prices at cart time. Tampered or incompatible configs (a bracelet in Cognac leather) are rejected server-side with a 400 — covered by xUnit tests.

**Stage design reference**: studied directly from Jacob & Co.'s live product pages — the pure-black void, the oversized baseline-cropped display serif layered over the watch, letterspaced uppercase micro-labels anchored to the stage corners, and pill CTAs sitting on top of the display type.

## The 3D details that sell the realism

- **Jewelry lighting**: a custom `<Environment>` of long thin `Lightformer` softbox strips — they draw the elongated white streaks across polished metal that define watch photography. A broad dim front fill sits *behind the camera*, because face-on polished surfaces mirror whatever is there (without it, the head renders as a silhouette).
- **Sunburst dial**: a canvas-generated radial `anisotropyMap` makes the specular highlight sweep around the dial as the camera orbits — the signature behavior of a real sunburst finish.
- **Fluted bezel**: 96 packed facets spun alternately ±45° around their radial axis, so adjacent facets mirror different light strips.
- **Materials**: brushed titanium via `anisotropy`, rose gold and steel via `clearcoat`, forged carbon via a generated marble texture under clearcoat, sapphire crystal via `transmission` + IOR 1.77.
- **Material transitions animate**: option swaps damp color/roughness/metalness over ~220 ms (`maath/easing`) instead of popping.
- **Motion**: Framer Motion values drive the 3D watch (entrance rise, settle pulse on option change, idle float) — read inside `useFrame`, since `framer-motion-3d` is deprecated on React 19/R3F v9. The same library animates the UI panel, price count-up, and cart drawer.
- **Cinematic focus**: clicking a part (or its panel section) glides the camera to a per-part viewpoint with critically-damped springs; grabbing the controls cancels the glide instantly.

![Dial close-up](docs/screenshots/dial-closeup.png)

## Performance

- Canvas is `ssr: false` behind a dynamic import — the page shell (header, panel, pricing) stays server-rendered for SEO; the 3D world hydrates in behind a branded veil.
- `PerformanceMonitor` gates the whole postprocessing chain (N8AO, Bloom, Vignette); `AdaptiveDpr` regresses resolution under load; `dpr` capped at 2.
- Every generated texture is built once and cached (`Map` keyed by option); geometries are memoized; material *properties* mutate in place rather than remounting meshes.
- Procedural model ⇒ zero network weight for 3D assets, no license constraints, and every mesh is a named part — the `WatchModel` component is the single swap point if a scanned `.glb` ever replaces it.

## Screenshots

| | |
|---|---|
| ![The collection](docs/screenshots/collection-grid.png) | ![Steel fluted](docs/screenshots/steel-fluted-ui.png) |
| ![Carbon tachymeter](docs/screenshots/carbon-tachymeter.png) | ![Server-verified cart](docs/screenshots/cart-server-verified.png) |

## Running locally

```bash
# Web (Node 22+)
cd web
npm install
npm run dev            # http://localhost:3000, client-only demo mode

# API (.NET 10) — optional, enables server-verified pricing
cd api/Chronos.Api
dotnet run --urls http://localhost:5199
# then: echo NEXT_PUBLIC_API_URL=http://localhost:5199 > web/.env.local

# Tests
cd api && dotnet test
cd web && npm run lint && npx tsc --noEmit
```

## Deployment

- **Web → Vercel**: import the repo, set *Root Directory* to `web/`, add `NEXT_PUBLIC_API_URL` env var. Without it the app runs honestly in demo mode.
- **API → Azure App Service (F1 free)**: `.github/workflows/azure-api-deploy.yml` tests, publishes and deploys on every push touching `api/**`. Requires the `AZURE_WEBAPP_PUBLISH_PROFILE` secret and your app name in the workflow env. Add your Vercel domain to `AllowedOrigins` in `appsettings.json`.
- The catalog warmup query fires on page load specifically to absorb the F1 tier's cold start before the user opens the cart.

## QA harness

`web/scripts/qa-shot.mjs` and `qa-interact.mjs` drive headless Chrome against the dev server: screenshot any configuration via URL params, click through options, verify the URL mirror, exercise camera focus and the cart. Every visual decision in this repo was reviewed against these renders.
