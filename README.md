# Turborepo starter

This Turborepo starter is maintained by the Turborepo core team.

## Using this example

Run the following command:

```sh
npx create-turbo@latest
```

## What's inside?

This Turborepo includes the following packages/apps:

### Apps and Packages

- `docs`: a [Next.js](https://nextjs.org/) app
- `web`: another [Next.js](https://nextjs.org/) app
- `@repo/ui`: a stub React component library shared by both `web` and `docs` applications
- `@repo/eslint-config`: `eslint` configurations (includes `eslint-config-next` and `eslint-config-prettier`)
- `@repo/typescript-config`: `tsconfig.json`s used throughout the monorepo

Each package/app is 100% [TypeScript](https://www.typescriptlang.org/).

### Utilities

This Turborepo has some additional tools already setup for you:

- [TypeScript](https://www.typescriptlang.org/) for static type checking
- [ESLint](https://eslint.org/) for code linting
- [Prettier](https://prettier.io) for code formatting

### Build

To build all apps and packages, run the following command:

```
cd my-turborepo

# With [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation) installed (recommended)
turbo build

# Without [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation), use your package manager
npx turbo build
yarn dlx turbo build
pnpm exec turbo build
```

You can build a specific package by using a [filter](https://turborepo.com/docs/crafting-your-repository/running-tasks#using-filters):

```
# With [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation) installed (recommended)
turbo build --filter=docs

# Without [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation), use your package manager
npx turbo build --filter=docs
yarn exec turbo build --filter=docs
pnpm exec turbo build --filter=docs
```

### Develop

To develop all apps and packages, run the following command:

```
cd my-turborepo

# With [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation) installed (recommended)
turbo dev

# Without [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation), use your package manager
npx turbo dev
yarn exec turbo dev
pnpm exec turbo dev
```

You can develop a specific package by using a [filter](https://turborepo.com/docs/crafting-your-repository/running-tasks#using-filters):

```
# With [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation) installed (recommended)
turbo dev --filter=web

# Without [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation), use your package manager
npx turbo dev --filter=web
yarn exec turbo dev --filter=web
pnpm exec turbo dev --filter=web
```

### Remote Caching

> [!TIP]
> Vercel Remote Cache is free for all plans. Get started today at [vercel.com](https://vercel.com/signup?/signup?utm_source=remote-cache-sdk&utm_campaign=free_remote_cache).

Turborepo can use a technique known as [Remote Caching](https://turborepo.com/docs/core-concepts/remote-caching) to share cache artifacts across machines, enabling you to share build caches with your team and CI/CD pipelines.

By default, Turborepo will cache locally. To enable Remote Caching you will need an account with Vercel. If you don't have an account you can [create one](https://vercel.com/signup?utm_source=turborepo-examples), then enter the following commands:

```
cd my-turborepo

# With [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation) installed (recommended)
turbo login

# Without [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation), use your package manager
npx turbo login
yarn exec turbo login
pnpm exec turbo login
```

This will authenticate the Turborepo CLI with your [Vercel account](https://vercel.com/docs/concepts/personal-accounts/overview).

Next, you can link your Turborepo to your Remote Cache by running the following command from the root of your Turborepo:

```
# With [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation) installed (recommended)
turbo link

# Without [global `turbo`](https://turborepo.com/docs/getting-started/installation#global-installation), use your package manager
npx turbo link
yarn exec turbo link
pnpm exec turbo link
```

### Docker + Neon (database)

The app is dockerized and uses **Neon** ([neon.tech](https://neon.tech)) for the database.

1. **Neon**: Create a project at [neon.tech](https://neon.tech). In the dashboard copy the **Connection string** (pooled). Add `?sslmode=require` if not present.

2. **Env files** (do not commit real secrets):
   - `apps/api/.env` – copy from `apps/api/.env.example`, set `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL`.
   - `apps/web/.env` – copy from `apps/web/.env.example`, set `NEXT_PUBLIC_API_URL` (for local/docker use `http://localhost:4000`).

3. **Migrations**: Run against Neon from your machine:
   ```bash
   cd apps/api && npx prisma migrate deploy
   ```
   (Ensure `DATABASE_URL` in `apps/api/.env` points to Neon.)

4. **Run with Docker** (from repo root):
   ```bash
   docker compose build
   docker compose up
   ```
   - API: http://localhost:4000  
   - Web: http://localhost:3000  

5. **Production build for web**: To bake in the public API URL, build with:
   ```bash
   docker build -f apps/web/Dockerfile --build-arg NEXT_PUBLIC_API_URL=https://your-api-url.com .
   ```

**Tables not showing in Neon?** Run migrations with `DATABASE_URL` pointing to your Neon project: `cd apps/api && npx prisma migrate deploy`. Check the Neon dashboard (SQL Editor or Tables) for the `public` schema.

### Deploy with Render (Docker image)

Deploy by giving Render the **image link** (image must be in a public registry).

1. **Push images to a registry** (from repo root).  
   **Docker Hub** (replace `YOUR_DOCKERHUB_USER` with your username):
   ```bash
   docker login
   docker build -f apps/api/Dockerfile -t YOUR_DOCKERHUB_USER/notion-clone-api:latest .
   docker push YOUR_DOCKERHUB_USER/notion-clone-api:latest

   docker build -f apps/web/Dockerfile --build-arg NEXT_PUBLIC_API_URL=https://YOUR-API-URL.onrender.com -t YOUR_DOCKERHUB_USER/notion-clone-web:latest .
   docker push YOUR_DOCKERHUB_USER/notion-clone-web:latest
   ```
   Image links will be: `docker.io/YOUR_DOCKERHUB_USER/notion-clone-api:latest` and `docker.io/YOUR_DOCKERHUB_USER/notion-clone-web:latest`.

2. **Render – API service**
   - [dashboard.render.com](https://dashboard.render.com) → **New** → **Web Service**.
   - **Deploy from**: choose **Docker** (or **Private Docker image** / **Public image** if your registry is not GitHub).
   - **Docker image URL**: `docker.io/YOUR_DOCKERHUB_USER/notion-clone-api:latest` (or your registry URL).
   - **Instance type**: Free (or paid).
   - **Environment**: Add `DATABASE_URL` (Neon connection string), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL` (your web app URL, e.g. `https://your-web.onrender.com`), `PORT=4000`.
   - Create. Note the API URL (e.g. `https://notion-clone-api.onrender.com`).

3. **Render – Web service**
   - **New** → **Web Service**.
   - **Docker image URL**: `docker.io/YOUR_DOCKERHUB_USER/notion-clone-web:latest` (build with `NEXT_PUBLIC_API_URL` set to the API URL from step 2).
   - **Environment**: `PORT=3000`, and `NEXT_PUBLIC_API_URL=https://notion-clone-api.onrender.com` if not baked into the image.
   - Create.

4. **Migrations**: Before or after first deploy, run once from your machine: `cd apps/api && npx prisma migrate deploy` with `DATABASE_URL` pointing to Neon.

5. **Redeploy**: After code changes, rebuild and push the image, then in Render use **Manual Deploy** → **Deploy latest image** (or enable a registry webhook).

### Host on GCP (free tier)

1. **GCP**: Create a project, enable **Cloud Run**, **Artifact Registry**, and **Secret Manager**.
2. **Secrets**: In Secret Manager create secrets for `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (and any others your API needs). Use the same values as in `apps/api/.env`.
3. **Build images**: From repo root, build and push to Artifact Registry (e.g. `gcloud builds submit --tag REGION-docker.pkg.dev/PROJECT_ID/REPO/api . -f apps/api/Dockerfile`, same for web with `apps/web/Dockerfile`). Create the repo first in Artifact Registry.
4. **Deploy API**: In Cloud Run create a service from the API image. Set **min instances 0** (free tier). Add env vars or mount secrets from Secret Manager (e.g. `DATABASE_URL` from the secret). Note the service URL.
5. **Deploy Web**: Deploy the web image with build arg `NEXT_PUBLIC_API_URL=<your-api-cloud-run-url>`. In the web Cloud Run service, set that same URL as env if needed.
6. **CORS**: In your API (e.g. `main.ts`) set `FRONTEND_URL` to your web app URL (e.g. the Cloud Run URL of the web service).

Free tier: Cloud Run gives ~2M requests/month; Neon free tier for DB; no Cloud SQL needed.

## Useful Links

Learn more about the power of Turborepo:

- [Tasks](https://turborepo.com/docs/crafting-your-repository/running-tasks)
- [Caching](https://turborepo.com/docs/crafting-your-repository/caching)
- [Remote Caching](https://turborepo.com/docs/core-concepts/remote-caching)
- [Filtering](https://turborepo.com/docs/crafting-your-repository/running-tasks#using-filters)
- [Configuration Options](https://turborepo.com/docs/reference/configuration)
- [CLI Usage](https://turborepo.com/docs/reference/command-line-reference)
