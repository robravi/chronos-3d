# Deploying Chronos 3D

Target architecture (what the code is already built for):

| Piece | Host | Cost |
|---|---|---|
| `web/` — Next.js 16 app | Vercel (Hobby) | Free |
| `api/` — ASP.NET Core pricing API | Azure App Service, **F1 free tier** | Free |
| CI/CD for the API | GitHub Actions (`.github/workflows/azure-api-deploy.yml`, already in repo) | Free |

The order below is deliberate: the web app ships first in **demo mode** (no API needed — pricing is optimistic client-side), so you have a live site after Phase 1. The API and server-verified pricing come online in Phases 2–4.

---

## Phase 0 — Commit and publish the repo

The repo has no remote yet and the celestial-dial work is uncommitted.

1. **Set the personal identity for this repo** (repo-local, so it can't leak into work repos — and work identity can't leak in here). From the project root:

   ```bash
   git config user.name  "robravi"
   git config user.email "<your personal GitHub email>"   # NOT the uzera.com address
   ```

   If you use GitHub's private relay, the email is shown at github.com/settings/emails (`<id>+robravi@users.noreply.github.com`).

2. **Commit the pending work:**

   ```bash
   git add -A
   git status          # sanity check: no .env.local, no .qa/, no bin/obj (all git-ignored)
   git commit -m "Celestial zodiac dial: hero constellation in sign power color"
   ```

3. **Create the public GitHub repo and push.** Either at github.com/new (name: `chronos-3d`, Public, no README/license — the repo already has content), then:

   ```bash
   git remote add origin https://github.com/robravi/chronos-3d.git
   git push -u origin main
   ```

   or in one step with the GitHub CLI (log in as robravi first — `gh auth status` to check):

   ```bash
   gh repo create chronos-3d --public --source . --push
   ```

   > Pushing `main` now is safe: the Azure workflow only triggers on changes under `api/**`, and even then it fails harmlessly at the Deploy step until the secret exists (Phase 3).

---

## Phase 1 — Web on Vercel (live in demo mode)

4. vercel.com → **Add New… → Project** → Import `robravi/chronos-3d`.
   - **Root Directory: `web`** ← the one setting that matters; everything else (framework = Next.js, build = `next build`) auto-detects.
   - **Do not set any environment variables yet.** Without `NEXT_PUBLIC_API_URL` the app runs in its designed client-only demo mode.
   - Deploy. Note your production domain, e.g. `https://chronos-3d.vercel.app` (shown on the project page — if the name was taken, Vercel appends a suffix; use whatever it actually gives you).

   ✅ Checkpoint: the collection page and `/atelier` work at that URL; pricing updates instantly (client-side); cart quotes are not yet server-verified.

---

## Phase 2 — Azure account + App Service for the API

5. **Create a free Azure account**: azure.microsoft.com/free (needs a card for identity, nothing is charged; the F1 App Service tier is free forever, independent of the 30-day credits).

6. **Create the Web App**: portal.azure.com → *Create a resource* → **Web App**:
   - **Name**: globally unique, e.g. `chronos-api-robravi` → the API URL becomes `https://chronos-api-robravi.azurewebsites.net`. (`chronos-api` alone is likely taken.)
   - **Publish**: Code · **Runtime stack**: .NET 10 · **OS**: Linux · **Region**: nearest to you.
   - **Pricing plan**: create a new App Service Plan and pick **Free F1**.
   - Create, wait for deployment.

7. **Get the publish profile**:
   - In the Web App: *Settings → Configuration → General settings* → set **SCM Basic Auth Publishing Credentials = On** → Save. (New App Services ship with it off; publish-profile deploys need it.)
   - Overview page → **Download publish profile** (a small XML file).

---

## Phase 3 — Wire the GitHub Actions deploy

8. **Add the secret**: GitHub repo → *Settings → Secrets and variables → Actions → New repository secret*:
   - Name: `AZURE_WEBAPP_PUBLISH_PROFILE`
   - Value: the entire contents of the downloaded publish-profile XML.

9. **Set the app name** in `.github/workflows/azure-api-deploy.yml`:

   ```yaml
   env:
     AZURE_WEBAPP_NAME: chronos-api-robravi   # ← your actual Web App name
   ```

10. **Whitelist your real Vercel domain** in `api/Chronos.Api/appsettings.json` — replace the `https://chronos-3d.vercel.app` placeholder if your domain differs, keeping the localhost entries:

    ```json
    "AllowedOrigins": [
      "http://localhost:3000",
      "http://localhost:3007",
      "https://<your-project>.vercel.app"
    ]
    ```

    Commit and push both edits. Because the workflow watches `api/**` and the workflow file, this push triggers it: **test → publish → deploy** (also triggerable manually via Actions → *Deploy API to Azure App Service* → Run workflow).

    ✅ Checkpoint (first hit may take ~30 s — F1 cold start):

    ```bash
    curl https://chronos-api-robravi.azurewebsites.net/api/catalog
    ```

    should return the catalog JSON.

    > CORS note: origins are read from configuration, so you can also override without a code push via Azure *Environment variables*: `AllowedOrigins__0`, `AllowedOrigins__1`, … (array indices).

---

## Phase 4 — Point the web app at the live API

11. Vercel → project → *Settings → Environment Variables*:
    - `NEXT_PUBLIC_API_URL` = `https://chronos-api-robravi.azurewebsites.net` (Production — add Preview too if you want PR previews server-verified).
    - `NEXT_PUBLIC_*` vars are **inlined at build time** → go to *Deployments* → latest → **Redeploy** to take effect.

---

## Phase 5 — End-to-end verification

- Open the production site → `/atelier` → configure a watch → **Add to Cart** → the drawer should show the **server-verified** quote (round-trip to Azure).
- Share-link check: open the site with a config in the URL, e.g. `/atelier?case=roseGold&zodiac=sagittarius` — config hydrates from the query string.
- Tamper check: the server rejects incompatible configs (e.g. a bracelet in Cognac leather) with a 400 — the cart surfaces the validation error instead of a price.
- Cold start: after ~20 min idle, F1 sleeps. The first page load fires the catalog warmup query precisely to absorb this before the user opens the cart — expect the *first* interaction after a long idle to be slower; that's the free tier, not a bug.

## Known free-tier limits (fine for a portfolio demo)

- **F1 has no Always-On** → cold starts after idle; and a **60 CPU-minutes/day** quota (plenty for demo traffic).
- **Cart/reservation store is in-memory** (`ConcurrentDictionary`) → resets on every restart. Intentional for the demo.
- HTTPS is automatic on both `*.vercel.app` and `*.azurewebsites.net`. If you later add a custom domain on Vercel, add it to `AllowedOrigins` too.
