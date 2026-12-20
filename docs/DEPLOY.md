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

## The API on a server

The page stays on GitHub Pages. The FastAPI app in `backend/` runs on a Debian server behind nginx. Ready-made
files are in `deploy/`.

1. **Look first.** Check what already runs, without changing anything:

   ```bash
   sudo ss -ltnp                          # busy ports; pick a free one for the API (8010 by default)
   ls /etc/nginx/sites-enabled/           # existing sites
   python3 --version                      # 3.11 or newer
   ```

2. **Code and a user.** Clone the repository to `/opt/buyer-cabinet` and give it to a system user with no shell:

   ```bash
   sudo useradd --system --no-create-home --shell /usr/sbin/nologin buyer-cabinet
   sudo git clone https://github.com/ZEROM22/buyer-cabinet.git /opt/buyer-cabinet
   cd /opt/buyer-cabinet/backend
   sudo python3 -m venv .venv && sudo .venv/bin/pip install -r requirements.txt
   ```

3. **Service.** Copy `deploy/buyer-cabinet-api.service` to `/etc/systemd/system/`, then run
   `sudo systemctl daemon-reload` and `sudo systemctl enable --now buyer-cabinet-api`. Check it with
   `curl http://127.0.0.1:8010/api/health`.

4. **nginx.** Copy `deploy/nginx-api.conf` to `/etc/nginx/sites-available/buyer-cabinet-api`, set `server_name`
   and link it into `sites-enabled`. Then run `sudo nginx -t` and `sudo systemctl reload nginx`. Use reload, not
   restart, so other sites keep serving. Leave other sites' files alone.

5. **HTTPS.** Run `sudo certbot --nginx -d <server_name>`. Without a domain, a name like `<a-b-c-d>.sslip.io`
   resolves to the IP `a.b.c.d` and can get a certificate.

6. **Update.** Run `cd /opt/buyer-cabinet && sudo git pull && sudo systemctl restart buyer-cabinet-api`.

Server addresses, user names and keys stay out of the repository.

To host the page itself on the server as well, build it with `$env:VITE_BASE='/'; npm run build` and serve
`dist/` as static files.
