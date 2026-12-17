# poe2-trade-agent

[![CI](https://github.com/longnghiem/poe2-trade-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/longnghiem/poe2-trade-agent/actions/workflows/ci.yml)

A web tool for saving Path of Exile 2 trade searches as templates. Pick mods from a list or paste a
trade URL, adjust the numbers, and open the search on the official trade site with one click. You
can sort templates into folders and tags, and share them in a public library where others can
browse, copy them.

Live: https://poe.opisuomea.org

## Tech stack

- **Backend:** Python 3.14, FastAPI, SQLModel, PostgreSQL, Alembic, PyJWT, pwdlib, httpx; uv; pytest, Ruff, mypy.
- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, Zod, react-markdown (+ remark-gfm); oxlint, Prettier.
- **Production:** one Docker image, Docker Compose, nginx, GitHub Actions, GHCR, AWS SSM, AWS CDK (Python).

## Local development

Requirements: Docker with Docker Compose, [uv](https://docs.astral.sh/uv/), and [Node.js](https://nodejs.org/) 20.19 or newer.

### Database
- Starts a local PostgreSQL database.
```bash
docker compose up -d
```

- Shows the columns and indexes of the `user` table. Use `\dt` to list all tables.
```bash
docker compose exec db psql -U poe2_trade_agent -d poe2_trade_templates -c '\d "user"'
```

### Backend

```bash
cd backend
uv run fastapi dev app/main.py
```

- The API runs at: http://localhost:8000/api/v1
- Interactive API docs (Swagger) are at: http://localhost:8000/api/docs.

### API overview

All routes start with `/api/v1`. 🔒 = needs a login token (`Authorization: Bearer <token>`).

| Method | Route | What it does |
|---|---|---|
| GET | `/health` | Checks that the API and the database run |
| POST | `/auth/register` | Creates an account |
| POST | `/auth/login` | Logs in and returns a token |
| GET | `/users/current_user` 🔒 | The logged-in user |
| GET | `/mods?q=` 🔒 | Searches trade mods by text |
| GET | `/leagues` 🔒 | Trade league names, from poe.ninja |
| GET | `/utils/ratios?league=` 🔒 | Divine, Exalted and Chaos ratios of a league, both ways, from poe.ninja |
| POST | `/utils/ratios/refresh?league=` 🔒 | Reads the ratios from poe.ninja again (at most once a minute) |
| GET | `/utils/links?league=` 🔒 | poe.ninja's unique weapons page for the league, and Craft of Exile |
| GET | `/utils/uniques?league=&type=` 🔒 | Uniques of one category (e.g. `UniqueWeapons`) with price in Divine, listings and market value, from poe.ninja |
| GET | `/utils/candidates?league=` 🔒 | Uniques whose price may depend on one mod's roll, with trade links to a low and a high roll (computed once a day) |
| GET, POST | `/utils/confirmed-candidate` 🔒 | Your confirmed price ranges (private; `?league=` filters), the last changed first; or saves one |
| PUT, DELETE | `/utils/confirmed-candidate/{id}` 🔒 | Replaces or deletes one of your confirmed price ranges |
| GET, POST | `/templates` 🔒 | Lists or creates your templates |
| GET, PUT, DELETE | `/templates/{id}` 🔒 | Reads, replaces or deletes one of your templates |
| POST | `/trade-links` 🔒 | Builds a trade site link from a search |
| POST | `/trade-links/parse` 🔒 | Reads a pasted trade site link into a search |
| GET | `/library?q=&category=&tag=&sort=` 🔒 | Public templates of everyone; `sort` is `new` or `votes` |
| POST | `/library/{id}/copy` 🔒 | Copies a public template to your templates |
| POST, DELETE | `/library/{id}/vote` 🔒 | Upvotes a public template, or removes your vote |
| GET, POST | `/notes` 🔒 | Lists your notes (private, sorted by title) or creates one |
| PUT, DELETE | `/notes/{id}` 🔒 | Replaces or deletes one of your notes |

Running tests and linter

```bash
uv run pytest
uv run ruff format .
```

### Database migrations

```bash
uv run alembic revision --autogenerate -m "add user table"  # draft a new migration from the models
uv run alembic upgrade head                                 # update the database to the latest migration
```

### Mod list

Downloads the list of trade mods into the `mod` table. Run it once, and again after game patches.

```bash
uv run python -m app.commands.import_mods  # local
docker compose -f compose.prod.yml exec backend python -m app.commands.import_mods  # production server
```

- Mod data: [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2), MIT, © 2020 Alexander Drozdov.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

- The page runs at: http://localhost:5173

Checks (all must pass before a commit):

```bash
npm run lint          # oxlint
npm run format        # Prettier
npm run build         # type check and production build into dist/
```

## Docker image

- Build and run the whole app with the local database (stop `fastapi dev` first: both use port 8000):
```bash
docker compose --profile app up -d --build
```

- The app runs at http://localhost:8000, the API docs at http://localhost:8000/api/docs.
- Stop it:
```bash
docker compose --profile app down
```

## Production

`compose.prod.yml` runs the app's image on the opisuomea.org server, next to the Finnish learning app. The server's nginx
serves HTTPS for poe.opisuomea.org (`deploy/nginx/poe2-trade-agent.conf`), and its PostgreSQL holds the data. The AWS
permissions are made with the AWS CDK in `infra/`: see [infra/README.md](infra/README.md).

- Settings: a `.env` next to `compose.prod.yml`. `.env.prod.example` lists every setting; the real file is kept in AWS Parameter Store.
- Check the file and the settings:
```bash
docker compose -f compose.prod.yml --env-file .env.prod.example config --quiet
```

- On the server, in the folder with `compose.prod.yml` and `.env`:
```bash
docker compose -f compose.prod.yml up -d      # start or update
docker compose -f compose.prod.yml ps         # what runs
docker compose -f compose.prod.yml logs backend
```

### Deploy

Every push to `main` deploys, after the CI checks pass (the `deploy` job in `.github/workflows/ci.yml`):
- builds the image and pushes it to `ghcr.io/longnghiem/poe2-trade-agent` (tags: the commit and `latest`);
- runs `deploy/deploy.sh` on the server through AWS SSM: it downloads `compose.prod.yml`, writes `.env` from Parameter Store and starts the new image;
- checks `https://<DOMAIN>/api/v1/health`.

### Maintenance

After a game patch, once [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2) has updated its files:

```bash
sudo docker compose -f compose.prod.yml exec backend python -m app.commands.import_mods
```

Read the logs:
```bash
sudo docker compose -f compose.prod.yml logs --tail 200 backend      # the last 200 lines
sudo docker compose -f compose.prod.yml logs backend | grep -E "WARNING|ERROR"
sudo tail -n 50 /var/log/nginx/poe2-trade-agent.error.log
```


## License

[MIT](LICENSE)

---

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.