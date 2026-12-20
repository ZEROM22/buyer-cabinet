# Publishing

## Primary: GitHub Pages (GitHub Actions)

Live: https://zerom22.github.io/buyer-cabinet/

1. `vite.config.ts` sets `base` to `/buyer-cabinet/` by default; `VITE_BASE=/` builds for a root-hosted site (VPS).
2. Workflow `.github/workflows/deploy.yml`: on push to `main` (and on PRs, without deploying) it runs `npm ci` →
   lint → unit tests → Playwright e2e (which builds `dist/`) → `actions/upload-pages-artifact` →
   `actions/deploy-pages` → **`verify-live`**: the same e2e suite against the deployed URL. Permissions:
   `pages: write`, `id-token: write` (the `verify-live` job only reads).
3. One-time setup: Settings → Pages → Source: **GitHub Actions**. Via CLI:
   `gh api -X POST repos/{owner}/{repo}/pages -f build_type=workflow`.
4. Verify as a stranger would: `verify-live` does it on every deploy — each Playwright test runs in a fresh browser
   context with no cookies or login, which is what a private window gives. It checks every `?state=`, the PDF
   download and its `application/pdf` type, and that no request returns 4xx/5xx (fonts, PDF). Locally:
   `$env:BASE_URL='https://zerom22.github.io/buyer-cabinet/'; npx playwright test`.

The repository is public, so the reviewer needs no extra access.

Pitfalls:

- Without the right `base`, assets and the PDF 404 under the sub-path.
- There are no routes (state lives in `?state=`), so the SPA `404.html` trick is not needed.
- The Pages CDN may take up to ~10 minutes to refresh; check the asset hash in `index.html` after a deploy.

## Fallback and backend: VPS (Debian)

**Another site already runs on the VPS — it must not be touched.** Any change starts with read-only reconnaissance.
Access goes through the owner's session (they sign in over SSH themselves); keys and passwords never enter the repo.

Reconnaissance (changes nothing):

```bash
sudo ss -ltnp                       # who listens on 80/443, which ports are free
ls /etc/nginx/sites-enabled/ 2>/dev/null; ls /etc/caddy 2>/dev/null
systemctl list-units --type=service --state=running | head -50
df -h; free -h; python3 --version
```

Plan if nginx is in place:

1. **A separate host name** so the existing site's configuration stays untouched. There is no own domain, so use
   `<a-b-c-d>.sslip.io`, built from the server's IPv4 with dashes (sslip.io DNS resolves such names to the embedded
   IP). If the existing site does not use the provider-assigned host name, that name works too. The real address is
   not stored in the repository.
2. A new file `/etc/nginx/sites-available/buyer-cabinet` with the `server_name` from step 1, symlinked into
   `sites-enabled`. Existing files are not edited.
3. Static files: `/var/www/buyer-cabinet` (built with `VITE_BASE=/`). API (if built): `location /api/` →
   `proxy_pass http://127.0.0.1:8010` (pick a free port per `ss`).
4. `sudo nginx -t`, and only on success `sudo systemctl reload nginx` — reload, not restart: the existing site keeps
   serving.
5. HTTPS: `sudo certbot --nginx -d <name from step 1>` — certbot edits only our server block.
6. Backend: systemd unit `buyer-cabinet-api.service` (uvicorn, dedicated user, venv in `/opt/buyer-cabinet`).
7. Updates: `rsync`/`scp` of `dist/` + `systemctl restart buyer-cabinet-api`. Script `scripts/deploy-vps.sh` reads the
   host from environment variables, not from the repo.

If it runs Caddy or something else — report the reconnaissance results to the owner first.

## What goes into the README

Local run commands, reproducible Pages steps, the demo link and — if built — the VPS address marked as an additional
option.
