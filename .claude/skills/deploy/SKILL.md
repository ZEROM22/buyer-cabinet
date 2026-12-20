---
name: deploy
description: Publishing to GitHub Pages through GitHub Actions, the base path, the check against the live site and hosting on your own server. Use when changing the workflow, Vite's base or anything about hosting.
---

# Deploy

Full steps are in `docs/DEPLOY.md`.

## GitHub Pages

- `.github/workflows/deploy.yml` has three jobs: build, deploy and verify-live. Do not drop verify-live: it is the
  only check of the real host.
- The base path comes from `VITE_BASE` and defaults to `/buyer-cabinet/`. Static files such as the PDF are linked
  through `import.meta.env.BASE_URL`, never from the root.
- After a deploy, check `gh run view` and open the live URL.

## The API on a server

- Steps are in `docs/DEPLOY.md`, and the files are in `deploy/`.
- Look before changing anything: busy ports (`ss -ltnp`), existing nginx sites, the Python version.
- If the server hosts other sites, add a separate nginx server block and leave theirs alone. Run `nginx -t`, then
  `reload`, never `restart`.
- The service runs as its own system user, bound to `127.0.0.1`.
- Server addresses, user names and keys never go into the repository, including docs and commit messages.
