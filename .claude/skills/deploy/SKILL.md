---
name: deploy
description: Publishing to GitHub Pages through GitHub Actions, the base path, the check against the live site and hosting on your own server. Use when changing the workflow, Vite's base or anything about hosting.
---

# Deploy

Full steps are in `docs/DEPLOY.md`.

## GitHub Pages

- `.github/workflows/deploy.yml` has four jobs: build, backend, deploy and verify-live. Do not drop verify-live: it
  is the only check of the real hosts. It tests both versions: `/buyer-cabinet/` and `/buyer-cabinet/with-api/`.
- The API version is a second Vite build with `VITE_API_URL`, put into `dist/with-api/`.
- The base path comes from `VITE_BASE` and defaults to `/buyer-cabinet/`. Static files such as the PDF are linked
  through `import.meta.env.BASE_URL`, never from the root.
- After a deploy, check `gh run view` and open the live URL.

## The API on a server

- Steps are in `docs/DEPLOY.md`, and the files are in `deploy/`.
- Look before changing anything: busy ports (`ss -ltnp`), running containers, the Caddy config.
- Install nothing on the host. The API is one container that joins the Caddy network and publishes no ports, so
  `docker compose down --rmi all` removes it.
- If the server hosts other sites, add one separate, marked block to the Caddyfile and leave the rest alone. Run
  `caddy validate`, then `caddy reload`, never a restart. Append in place: a replaced file is not seen by the
  running container.
- User names, keys and the server's host name never go into the repository, including docs and commit messages.
  The only server address in the repo is the public API link in README.md and docs/DEPLOY.md.
