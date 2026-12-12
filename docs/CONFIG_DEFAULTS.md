# Configurable defaults

Values not specified in the architecture PDF. Override via CDK context, env, or SSM before production use.

| Setting | Default | Slice |
|---------|---------|-------|
| Region | `ap-south-1` | S1 |
| Stack name (local) | `Sumudo27Dev` | S1 |
| Stack name (prod) | `Sumudo27Prod` (authorized only) | S1 |
| Cognito self-signup | disabled | S1 → enable S6 |
| MFA | OPTIONAL TOTP | S1 → tighten S6 |
| Free monthly credits | `100` | S6 |
| Max upload size | `2 GiB` | S2 |
| Allowed MIME | `video/mp4`, `video/quicktime`, `video/webm` | S2 |
| Presigned URL TTL | `15 minutes` | S2 |
| Per-workspace daily AI calls | `50` | S3 |
| Max concurrent renders | `3` | S4 |
| Render timeout | `30 minutes` | S4 |
| SQS maxReceiveCount | `3` | S4 |
| Lifecycle | proxies 7d / uploads 30d / renders 90d | S12 |
| Log retention | `14 days` | S1 |
| Budget alerts | `$100`, `$150` USD | S1 |
| AI model | `claude-sonnet-4-20250514` | S3 |
