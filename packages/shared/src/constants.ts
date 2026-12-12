/** Configurable defaults (PDF unspecified). Override via env / SSM / CDK context. */

export const CONFIG_DEFAULTS = {
  region: "ap-south-1",
  stackNameDev: "Sumudo27Dev",
  stackNameProd: "Sumudo27Prod",
  cognitoSelfSignupEnabled: false,
  freeMonthlyCredits: 100,
  maxUploadBytes: 2 * 1024 * 1024 * 1024,
  allowedVideoMimeTypes: [
    "video/mp4",
    "video/quicktime",
    "video/webm",
  ] as const,
  presignedUrlTtlSeconds: 15 * 60,
  perWorkspaceDailyAiCalls: 50,
  maxConcurrentRenderTasks: 3,
  renderTaskTimeoutMinutes: 30,
  sqsMaxReceiveCount: 3,
  fileLifecycleDays: {
    proxies: 7,
    uploads: 30,
    renders: 90,
  },
  cloudWatchLogRetentionDays: 14,
  budgetAlertsUsd: [100, 150] as const,
  aiModel: "claude-sonnet-4-20250514",
} as const;

export const STUDIO_TABLE_ENTITY = "studio" as const;
