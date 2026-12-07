# Architecture decisions

## 1. Hosting: the shared opisuomea.org server

- **Decision:** the app runs as one Docker container next to the Finnish learning app, on its `t3.micro` server. The
  server's nginx serves HTTPS, and its PostgreSQL holds the data. GitHub Actions deploys through GHCR and AWS SSM; the
  AWS CDK (`infra/`) makes only the IAM permissions.
- **Why:** $0 added; the server, nginx, certbot and PostgreSQL already exist.
- **Consequences:** the two apps share 1 GB of memory (198 MB available after the first deploy); if it gets slow,
  change to `t3.small`. A broken nginx file stops both sites, so always `nginx -t` first.

## 2. Trade links: `?q=` links that the browser opens

- **Decision:** the app builds `https://www.pathofexile.com/trade2/search/poe2/<league>?q=<JSON>` links, and the
  user's browser opens them. The backend never calls GGG's servers. Pasted `?q=` and `H4sI…` links are both read.
- **Why:** no rate limits, nothing against GGG's terms; Exiled Exchange 2 builds links the same way. Self-made `H4sI…`
  links were rejected by the site.
- **Consequences:** GGG can change the format. Templates are stored as plain fields, so only the link builder would
  change.

## 3. Login token: a JWT in `localStorage`

- **Decision:** the token is kept in `localStorage` and sent as `Authorization: Bearer <token>`; it expires after
  7 days (`JWT_EXPIRE_DAYS`).
- **Why:** simple, works with Swagger, and the same as the Finnish app.
- **Rejected:** an HttpOnly cookie (needs CSRF protection), a refresh-token setup (more code).
- **Consequences:** an XSS bug could read the token. React escapes all text, and the app never renders user text as
  HTML.