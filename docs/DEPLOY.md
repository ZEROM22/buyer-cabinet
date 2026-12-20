# Deploy

## GitHub Pages

Live: https://zerom22.github.io/buyer-cabinet/

API: https://api.135-148-148-113.sslip.io/docs

[`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) runs on every push to `main`. Pull requests run
the build job only.

1. **build:**
   - `npm ci`, lint, unit tests;
   - browser tests, which also build `dist/`;
   - a second build with `VITE_API_URL` into `dist/with-api/`; each build gets the other's path in
     `VITE_OTHER_VERSION_URL` for the data source switch;
   - upload `dist/` for Pages.
2. **backend:** pytest for the API.
3. **deploy:** `actions/deploy-pages`, once both jobs pass.
4. **verify-live:** the same browser tests against both published versions. Each test starts a clean browser with
   no cookies, so it sees the site as a new visitor does. The API version also checks that the server is up.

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

The page stays on GitHub Pages. The FastAPI app in `backend/` runs in one Docker container on a server where Caddy
already runs in Docker and serves other sites. Caddy gets the HTTPS certificate and passes requests for the API host
to the container. Nothing is installed on the host, so removing the API leaves the server as it was.

Files: `backend/Dockerfile`, `deploy/compose.yaml` and `deploy/Caddyfile.api`.

1. **Look first.** Check what already runs, without changing anything:

   ```bash
   sudo ss -ltnp                                  # who holds ports 80 and 443
   sudo docker ps                                 # the Caddy container and its compose project
   sudo docker inspect <caddy> -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}'   # its networks
   ```

2. **Start the container.** It joins the Caddy network and publishes no ports:

   ```bash
   git clone --depth 1 https://github.com/ZEROM22/buyer-cabinet.git ~/buyer-cabinet
   cd ~/buyer-cabinet/deploy
   echo "PROXY_NETWORK=<caddy network>" > .env
   sudo docker compose up -d --build
   sudo docker exec <caddy> wget -qO- http://buyer-cabinet-api:8000/api/health   # {"status":"ok"}
   ```

3. **Add the Caddy block.** Copy the block from `deploy/Caddyfile.api` to the end of the existing Caddyfile and set
   the host name. Without a domain, `api.<a-b-c-d>.sslip.io` resolves to the IP `a.b.c.d`. Check the result first,
   then reload. A reload has no downtime, and Caddy keeps the old config if the new one is invalid.

   ```bash
   sudo docker exec -i <caddy> caddy validate --adapter caddyfile --config /dev/stdin < Caddyfile
   sudo docker exec -i <caddy> caddy reload --adapter caddyfile --config /dev/stdin < Caddyfile
   ```

   Append to the file in place (`>>`) rather than replacing it. Docker mounts a single file by inode, so a
   replaced file stays invisible to the running container. If the other site is deployed by copying its
   Caddyfile, add the block to that copy too, or the next deploy removes it.

4. **Check.** `https://<api host>/api/health` returns `{"status":"ok"}`, and `/docs` shows the API. Also check
   that the other sites still respond.

5. **Update.** Run `cd ~/buyer-cabinet && git pull && cd deploy && sudo docker compose up -d --build`.

6. **Remove.** Delete the block from the Caddyfile and reload Caddy, then:

   ```bash
   cd ~/buyer-cabinet/deploy && sudo docker compose down --rmi all
   rm -rf ~/buyer-cabinet
   ```

   `sudo docker builder prune` also frees the build cache. It clears the cache of other projects too, which only
   makes their next build slower.

User names, keys and the server's own host name stay out of the repository. The public API address is the only
one listed.

To host the page itself on the server as well, build it with `$env:VITE_BASE='/'; npm run build` and serve
`dist/` as static files.
