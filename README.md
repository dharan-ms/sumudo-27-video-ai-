# Sumudo27

AI-powered video editing SaaS for creators, teams, administrators, and staff.

Built on AWS serverless (CDK TypeScript, Cognito, API Gateway HTTP API, Lambda + Hono, DynamoDB, S3, CloudFront) in **ap-south-1**.

Architecture source: [`docs/sumudo27-architecture-roadmap.pdf`](docs/sumudo27-architecture-roadmap.pdf).

## Current slice: S1 Foundation

This repository is a **greenfield** implementation. The PDF marks S1 as live in AWS (`Sumudo27Prod`); that deployment was **not verified** here (no AWS/GitHub access at scaffold time). Local CDK default stack name: **`Sumudo27Dev`**.

### Included

- React + TypeScript SPA (dark theme): landing, login, registration closed notice, dashboard, projects, settings
- Hono API Lambda: `/health`, `/me`, `/projects`, `/wallet`
- Dual JWT validation (API Gateway + Lambda)
- DynamoDB `studio` single-table design
- Private S3 web + media buckets, CloudFront OAC + security headers
- Cognito user pool with MFA (optional TOTP), `admin`/`staff` groups, **self-signup disabled**
- CloudWatch 14-day logs + Lambda error alarm
- AWS Budgets $100 / $150 (email via CDK context `budgetEmail`)

### Not included yet

Upload (S2), Claude/ElevenLabs (S3), Fargate render (S4), revisions (S5), public signup/credits (S6), roles (S7), admin UI (S8), Paddle/SES (S9), workspaces (S10), BYO keys (S11), WAF (S12).

## Quick start (local)

```bash
corepack prepare pnpm@9.15.0 --activate
corepack pnpm install
corepack pnpm --filter @sumudo27/shared build
corepack pnpm test

# API (AUTH_TEST_MODE memory store)
corepack pnpm dev:api

# Web (separate terminal) — Cognito unset → local test tokens
corepack pnpm dev:web
```

Copy [`env.example`](env.example) to `.env` / `apps/web/.env` when wiring real Cognito + API URLs.

## Tests & synth

```bash
corepack pnpm test
corepack pnpm build
corepack pnpm synth
```

`infra` `deploy` script is intentionally blocked. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Docs

- [Roadmap](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Config defaults](docs/CONFIG_DEFAULTS.md)
- [Deployment](docs/DEPLOYMENT.md)
