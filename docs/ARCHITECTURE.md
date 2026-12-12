# Architecture (S1)

Region: **ap-south-1**. Stack default: **Sumudo27Dev**.

```
Browser → CloudFront (HTTPS + security headers) → S3 web bucket (OAC, private)
Browser → Cognito (MFA optional, admin/staff groups, no self-signup)
Browser → HTTP API (JWT authorizer) → Hono Lambda → DynamoDB studio
                                              ↘ S3 media (private, CORS to CloudFront)
CloudWatch logs (14d) + Lambda error alarm
AWS Budgets $100 / $150 alerts
```

## DynamoDB single-table (`studio`)

| Entity | pk | sk | GSI1 |
|--------|----|----|------|
| User | `USER#id` | `PROFILE` | — |
| Project | `PROJECT#id` | `META` | `OWNER#uid` / `PROJECT#ts#id` |
| Wallet | `WALLET#id` | `BALANCE` | — |
| Ledger | `WALLET#id` | `LEDGER#ts#id` | — |
| Job | `JOB#id` | `META` | (later) |
| Style | `STYLE#id` | `META` | (later) |

## Auth

API Gateway validates Cognito JWTs. Lambda re-validates issuer + client audience (`aud` or `client_id`) before serving protected routes.

## Out of scope until later slices

Upload, Claude, Fargate/SQS/ECR, Paddle, SES, WAF, Route 53, workspaces, BYO keys.
