# Deploy

## GitHub Pages

Live: https://zerom22.github.io/buyer-cabinet/

[`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) runs on every push to `main`. Pull requests run
the build job only.

1. **build:**
   - `npm ci`, lint, unit tests;
   - browser tests, which also build `dist/`;
   - upload `dist/` for Pages.
2. **deploy:** `actions/deploy-pages`.
3. **verify-live:** the same browser tests against the published URL. Each test starts a clean browser with no
   cookies, so it sees the site as a new visitor does.

One-time setup: Settings → Pages → Source → **GitHub Actions**. With the CLI:
`gh api -X POST repos/{owner}/{repo}/pages -f build_type=workflow`.

The site lives under `/buyer-cabinet/`. `vite.config.ts` takes the base path from `VITE_BASE` and uses
`/buyer-cabinet/` if it is not set. For a repository with another name, set `VITE_BASE: /<repo-name>/` in the build
step.

Things to watch:

- With a wrong base path, scripts, fonts and the PDF return 404.
- There are no routes, since the state lives in `?state=`, so Pages needs no `404.html` trick.
- The Pages CDN can take a few minutes to update.

## Your own server

Build for a domain root and copy `dist/` to the server:

```powershell
$env:VITE_BASE='/'; npm run build
```

An example with nginx:

1. Add a new `server` block in `/etc/nginx/sites-available/buyer-cabinet` with its own `server_name`, and link it
   into `sites-enabled`. If the server already hosts other sites, leave their files alone.
2. Point `root` at the folder with `dist/`, for example `/var/www/buyer-cabinet`.
3. Run `sudo nginx -t`, then `sudo systemctl reload nginx`. Use reload, not restart, so other sites keep serving.
4. Get HTTPS with `sudo certbot --nginx -d <server_name>`. It changes only this server block.

Without a domain, a name like `<a-b-c-d>.sslip.io` resolves to the IP `a.b.c.d` and can get a certificate. Server
addresses and keys stay out of the repository.
