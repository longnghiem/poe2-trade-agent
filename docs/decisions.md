# Architecture decisions

## 1. Hosting: the shared opisuomea.org server

- **Decision:** the app runs as one Docker container next to the Finnish learning app, on its `t3.micro` server. The
  server's nginx serves HTTPS, and its PostgreSQL holds the data. GitHub Actions deploys through GHCR and AWS SSM; the
  AWS CDK (`infra/`) makes only the IAM permissions.
- **Why:** $0 added; the server, nginx, certbot and PostgreSQL already exist.
- **Consequences:** the two apps share 1 GB of memory (198 MB available after the first deploy); if it gets slow,
  change to `t3.small`. A broken nginx file stops both sites, so always `nginx -t` first.

## 2. Trade links: links that the browser opens

- **Decision:** the app builds `https://pathofexile2.com/trade/search/poe2/<league>/<H4sI…>` links (the search
  JSON, gzip-compressed, then Base64url-encoded, as in the site's own links), and the user's browser opens them. The
  backend never calls GGG's servers. Pasted links are read in both the new form and the old
  `https://www.pathofexile.com/trade2/search/poe2/<league>?q=<JSON>` or `…/<H4sI…>` forms.
- **Why:** no rate limits, nothing against GGG's terms. The site moved to pathofexile2.com, and its links carry the
  search as `H4sI…`. (On the old site, self-made `H4sI…` links were rejected, so the app built `?q=` links then.)
- **Consequences:** GGG can change the format. Templates are stored as plain fields, so only the link builder would
  change.

## 3. Login token: a JWT in `localStorage`

- **Decision:** the token is kept in `localStorage` and sent as `Authorization: Bearer <token>`; it expires after
  7 days (`JWT_EXPIRE_DAYS`).
- **Why:** simple, works with Swagger, and the same as the Finnish app.
- **Rejected:** an HttpOnly cookie (needs CSRF protection), a refresh-token setup (more code).
- **Consequences:** an XSS bug could read the token. React escapes all text, and the app never renders user text as
  HTML.

## 4. Market data: poe.ninja, read by the backend and kept in memory

- **Decision:** the Utils page's prices come from poe.ninja's API (`/poe2/api/...`), which the backend reads with a
  10 s timeout. Results are kept in memory per league; a failed read keeps the last good data, and only "nothing yet
  and poe.ninja down" answers 503. Links to poe.ninja take the league's slug from its index-state.
- **Why:** poe.ninja already supplies the league list; its API needs no key. Reading it on the server keeps it to a
  few calls an hour, whatever the number of users. It isn't GGG, so decision 2 still holds.
- **Consequences:** poe.ninja has no versioning or SLA ("the API exists to run the poe.ninja website"), so a change on
  its side breaks the page until the parser is updated; the warnings in the log show it. A restart empties the
  caches; they fill again on the first request.