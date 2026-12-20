---
name: deploy
description: Publishing the cabinet — GitHub Pages via Actions (primary) and a Debian VPS with nginx (fallback and backend) without touching the site already running there. Use when configuring the workflow or Vite base path, when deploying, and when checking the published version.
---

# Publishing

Step-by-step description and VPS reconnaissance: `docs/DEPLOY.md`. This skill holds the rules.

## GitHub Pages

- `vite.config.ts`: `base: process.env.VITE_BASE ?? '/buyer-cabinet/'`. Every link to a file in `public/` is built
  from `import.meta.env.BASE_URL`.
- The repo is public. Pages source = GitHub Actions
  (`gh api -X POST repos/{owner}/{repo}/pages -f build_type=workflow`). No secrets needed.
- Workflow `.github/workflows/deploy.yml`: on push to `main` and on PRs it runs `npm ci` → lint → unit tests →
  `playwright install chromium` → e2e (which runs `npm run build`) → `upload-pages-artifact` (`dist/`); the `deploy`
  job (`actions/deploy-pages`) is skipped for PRs. The Playwright output is uploaded as an artifact on failure.
- Action versions (checkout v7, setup-node v7, upload-artifact v7, upload-pages-artifact v5, deploy-pages v5) were
  checked against their releases on 2026-12-20.
- After a push: `gh run watch <id> --exit-status` once (never poll in a loop), then open the site and run e2e with
  `BASE_URL`.

## VPS — safety rules

- **Another site already runs on the server.** Its config files, certificates, services and ports are off limits.
- Start with read-only reconnaissance (`ss -ltnp`, `sites-enabled` listing, running services). Show the results to the
  owner before any change.
- Only add new things: a server block in a new file, a separate `/var/www/buyer-cabinet`, a separate systemd unit, a
  free local port for the API.
- `nginx -t` before `systemctl reload nginx` (reload, not restart). If `nginx -t` fails, remove our file and do not
  reload.
- certbot only for our host name (`-d …`), never `--expand` someone else's certificate.
- SSH goes through the owner's session. Host, user and keys are never committed: the deploy script reads them from
  environment variables (`VPS_HOST`, `VPS_USER`).
- Deleting or overwriting files on the server only after the owner confirms.

## Checking the published site

- Open over HTTPS in a window without sign-in, every `?state=`, download the PDF.
- No 404s in the network tab, valid certificate, the PDF is served as `application/pdf`.
- The README has the final link and reproducible steps.
