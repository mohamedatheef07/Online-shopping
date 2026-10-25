# On?Line marketplace monorepo

This repository contains the On?Line multi-vendor marketplace foundation with:

- Next.js storefront in `apps/web`
- NestJS API in `apps/api`
- Shared workspace configuration in the repo root

## Local setup

1. Install dependencies:
   npm install
2. Copy environment variables:
   cp .env.example .env
3. Start PostgreSQL and create the database.
4. Run Prisma generate and migrations:
   npm --workspace apps/api run prisma:generate
   npm --workspace apps/api run prisma:migrate
5. Start the API:
   npm --workspace apps/api run start:dev
6. Start the storefront:
   npm --workspace apps/web run dev

## Project status

This repository is in Phase 1 of the implementation plan: project foundation, environment validation, Prisma-ready schema, shared config, API health endpoint, and a working web shell.

## Notes

- The app is designed for Sri Lanka and uses LKR as the default currency.
- Payment, email, and cloud imaging providers are intentionally stubbed behind environment variables and documented integration boundaries.
- Do not commit real credentials or production secrets.
