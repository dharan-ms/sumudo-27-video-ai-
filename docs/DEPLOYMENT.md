# Deployment

**Never deploy without explicit founder approval.**

## Prerequisites

- Node 20+
- pnpm 9 (`corepack enable` then `corepack prepare pnpm@9.15.0 --activate`)
- AWS CLI v2 configured for the target account
- AWS CDK CLI (`pnpm --filter @sumudo27/infra exec cdk`)
- CDK bootstrap in `ap-south-1` (one-time, approved)

## Local verification (safe)

```bash
corepack pnpm install
corepack pnpm test
corepack pnpm build
corepack pnpm --filter @sumudo27/infra synth
```

## Review before deploy

```bash
cd infra
pnpm exec cdk diff -c stage=dev -c stackName=Sumudo27Dev -c budgetEmail=you@example.com
```

Only after written approval:

```bash
pnpm exec cdk deploy -c stage=dev -c stackName=Sumudo27Dev -c budgetEmail=you@example.com
```

## Production stack name

Use `Sumudo27Prod` **only** after auditing the existing authorized deployment and reconciling logical IDs. Blind deploy risks replacement of live resources.

## Post-deploy SPA publish

1. Build web with Cognito/API outputs in `apps/web/.env`
2. Sync `apps/web/dist` to the web bucket
3. Invalidate CloudFront `/*`

## Admin users (S1)

Self-signup is disabled. Create users with Cognito admin APIs / console and add `admin` / `staff` groups as needed.
