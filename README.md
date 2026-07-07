# Nexo Backend

Durable NestJS backend for Nexo v1.

## F1 Auth Scope

`NEXO-0007` introduces the `identity` module with:

- domain role and permission rules;
- an `IdentityProvider` interface for local auth now and external auth later;
- repository interfaces with in-memory and Prisma-shaped adapters;
- server-side Nest guards for authenticated and permissioned routes;
- placeholder seed configuration through environment variables only.

No real secrets should be written to this repository.

## Local Commands

```sh
npm install
npm run test
npm run build
```

## Local PostgreSQL

The local backend `.env` points at the Docker PostgreSQL service in
`../infra/docker-compose.yml`.

From the repository root:

```sh
docker compose -f infra/docker-compose.yml up -d nexo-postgres
```

Then apply migrations:

```sh
cd back
npm run db:deploy
```

Useful database commands:

```sh
npm run db:validate
npm run db:generate
npm run db:migrate
```

Generate local placeholder password hashes with:

```sh
npm run auth:hash-password -- "replace-with-local-password"
```
# backend
