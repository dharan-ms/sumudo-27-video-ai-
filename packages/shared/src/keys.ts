/** DynamoDB single-table key helpers for the studio table. */

export const Keys = {
  user: (userId: string) => ({
    pk: `USER#${userId}`,
    sk: "PROFILE",
  }),
  project: (projectId: string) => ({
    pk: `PROJECT#${projectId}`,
    sk: "META",
  }),
  /** GSI1: list projects owned by a user */
  projectOwnerGsi: (ownerId: string, createdAt: string, projectId: string) => ({
    gsi1pk: `OWNER#${ownerId}`,
    gsi1sk: `PROJECT#${createdAt}#${projectId}`,
  }),
  wallet: (ownerId: string) => ({
    pk: `WALLET#${ownerId}`,
    sk: "BALANCE",
  }),
  ledger: (ownerId: string, timestamp: string, entryId: string) => ({
    pk: `WALLET#${ownerId}`,
    sk: `LEDGER#${timestamp}#${entryId}`,
  }),
  job: (jobId: string) => ({
    pk: `JOB#${jobId}`,
    sk: "META",
  }),
  style: (styleId: string) => ({
    pk: `STYLE#${styleId}`,
    sk: "META",
  }),
} as const;

export type EntityType =
  | "USER"
  | "PROJECT"
  | "WALLET"
  | "LEDGER"
  | "JOB"
  | "STYLE";
