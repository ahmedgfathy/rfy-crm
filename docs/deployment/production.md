# Production deployment

`setup-nginx.sh` installs Nginx, installs dependencies, backs up the database,
applies migrations, syncs RBAC, builds the app and runs it with `pnpm start`
under systemd. It no longer runs `pnpm dev`.

## Environment

Create `.env` from `.env.example` before the first run:

- `DATABASE_URL` — SQLite URL, resolved against the project root by `lib/db-url.ts`.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` — used only by `pnpm db:seed`.
- `SESSION_TTL_SECONDS` — optional session lifetime.
- `NODE_ENV=production` is set by the service and is required for `Secure` cookies.

Do not commit `.env`; it is git-ignored. The systemd unit also loads
`EnvironmentFile=-<project>/.env`.

## Run

```bash
./setup-nginx.sh
```

For a fresh database, create the first administrator after setup:

```bash
ADMIN_EMAIL='admin@example.com' \
ADMIN_PASSWORD='a-long-unique-password-with-1-number' \
pnpm db:seed
```

## What the script does

1. Installs Nginx and curl.
2. `pnpm install --frozen-lockfile`.
3. Runs `scripts/backup-db.sh` when a database exists.
4. `prisma generate`, `prisma migrate deploy`, `pnpm db:sync-rbac`.
5. `pnpm build`.
6. Writes the Nginx reverse proxy and enables it.
7. Writes `rfy-nextjs.service` with `NODE_ENV=production`,
   `ExecStart=pnpm start --hostname 127.0.0.1 --port 3000`, `Restart=always`.
8. Reloads Nginx.

## Notes

- Nginx listens on `127.0.0.1:80` in this WSL setup. Change the `listen` line for
  LAN access.
- `X-Forwarded-For` is appended by Nginx; review `lib/request.ts` if you deploy
  behind additional proxies.
- The app is single-node SQLite. For multiple app instances, move to a
  client/server database and re-check migrations and backups.
