# Sumudo27 roadmap

Source of truth: [sumudo27-architecture-roadmap.pdf](./sumudo27-architecture-roadmap.pdf).

| Slice | Status in this repo | Scope |
|-------|---------------------|--------|
| S1 Foundation | In progress (greenfield) | Cognito, HTTP API, Hono Lambda, DynamoDB studio, S3 web+media, CloudFront OAC, budgets, alarms |
| S2 Upload | Not started | Presigned multipart upload, project assets |
| S3 Claude plan + prep | Not started | Fargate prep, ElevenLabs, Claude timeline.json |
| S4 Fargate render | Not started | SQS, dispatcher, ECS Spot, FFmpeg, wallet hold/settle |
| S5 Revise | Not started | Plan revisions + preview |
| S6 Signup + free credits | Not started | Cognito self-signup, EventBridge monthly credits |
| S7 Roles | Not started | owner/admin/editor/viewer permission matrix |
| S8 Admin panel | Not started | `/admin` + admin API |
| S9 Paddle + SES | Not started | Checkout, webhooks, receipts, ready emails |
| S10 Team workspaces | Not started | Workspaces, invites, isolation |
| S11 BYO Claude key | Not started | KMS-encrypted user keys |
| S12 Hardening | Not started | WAF, rate limits, lifecycle 7/30/90 |
| Phase 4 | Deferred | Instagram/YouTube publish, analytics, dubbing |

**Note:** The PDF marks S1 as LIVE in AWS. This workspace started empty and could not verify `Sumudo27Prod`. Default stack name here is `Sumudo27Dev`.
