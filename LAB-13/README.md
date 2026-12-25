# Lab 13 — Docker deployment and CI/CD

Northstar is copied from Lab 12 and packaged as a NestJS API and React storefront. The backend listens on port `3002` and exposes its API under `/api`. Compose runs the API, frontend, and a local PostgreSQL 16 database.

## Local Docker run

Requirements: Docker Desktop running, with Docker Compose v2 available.

From the repository root:

```bash
docker compose -f LAB-13/docker-compose.yml up --build
```

Open the storefront at `http://localhost:8080`; the API is at `http://localhost:3002/api/products`. Compose waits for PostgreSQL and the API health checks before starting the frontend. Stop with `Ctrl+C`, then remove containers with `docker compose -f LAB-13/docker-compose.yml down`. To also erase the local database volume, use `down -v`.

The Compose database and admin passwords are for local development. Change all credentials and use a long random `JWT_SECRET` for any public deployment.

## Images and CI

The Dockerfiles are in `backend/` and `frontend/`. GitHub Actions runs builds for pull requests and builds plus pushes `latest` and commit SHA tags on pushes to `main`.

1. Push this repository to GitHub and ensure the default branch is `main`.
2. In repository **Settings → Secrets and variables → Actions**, add `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN`. Use a Docker Hub access token, not the account password.
3. Push a change to `main` or run **Actions → Build and publish Docker images → Run workflow**. The workflow publishes `YOUR_DOCKERHUB_USERNAME/northstar-lab13-backend` and `YOUR_DOCKERHUB_USERNAME/northstar-lab13-frontend`.

The GitHub workflow can publish images, but it does not need Docker Hub credentials to build a pull request.

## Neon and Render deployment

1. Create a PostgreSQL project in Neon. Copy the pooled connection string (the hostname includes `-pooler`) and keep it private. Neon’s connection URI includes TLS settings; the backend also enables TLS when `DATABASE_URL` is set. ([Neon connection strings](https://neon.tech/docs/connect/connect-from-any-app))
2. Create a Render **Web Service** from the GitHub repository for the backend. Set **Root Directory** to `LAB-13/backend` and **Runtime** to **Docker**. The image exposes Render’s default web port `10000`; the app reads Render’s `PORT` environment variable. ([Render Docker docs](https://render.com/docs/docker), [Render web services](https://render.com/docs/web-services))
3. Add backend environment variables in Render:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon pooled connection string |
   | `JWT_SECRET` | long random secret |
   | `ADMIN_EMAIL` | administrator login email |
   | `ADMIN_PASSWORD` | unique strong password |

   TypeORM runs the included migrations when the backend starts. The backend URL should respond at `/api/products` (for example, `https://your-api.onrender.com/api/products`).

4. Create a second Render **Web Service** from the same GitHub repository. Set **Root Directory** to `LAB-13/frontend` and **Runtime** to **Docker**. Add `API_BASE_URL` with the backend URL plus `/api`, for example `https://your-api.onrender.com/api`. This value is applied when the frontend container starts, so a new image build is not needed to change it.
5. After both services deploy, open the frontend Render URL. Check `/` loads the store and the browser’s network panel shows successful requests to the backend `/api/products`. Also open the backend `/api/products` URL directly.

Render may sleep free web services when idle; the first request can take a short while to wake them. Keep the Neon URI and all passwords out of Git and screenshots.

## Deployment notes

- Render’s GitHub integration builds each Dockerfile from its configured root directory. Docker Hub images are available for other hosts or manual pulls; Render can also deploy a public Docker Hub image if you choose **Existing Image**.
- The backend enables permissive CORS for the storefront. Restrict allowed origins before using the app in a production environment with real customer data.
- The frontend Docker service serves React routes through Nginx and has a simple `/health` endpoint.
