import { z } from "zod";

const EnvSchema = z.object({
  AWS_REGION: z.string().default("ap-south-1"),
  STUDIO_TABLE_NAME: z.string().default("sumudo27-studio-local"),
  MEDIA_BUCKET_NAME: z.string().default("sumudo27-media-local"),
  COGNITO_USER_POOL_ID: z.string().optional(),
  COGNITO_CLIENT_ID: z.string().optional(),
  COGNITO_ISSUER: z.string().url().optional(),
  /** When "true", accept locally forged test JWTs (never in deployed Lambda). */
  AUTH_TEST_MODE: z.enum(["true", "false"]).default("false"),
});

export type ApiEnv = z.infer<typeof EnvSchema>;

let cached: ApiEnv | undefined;

export function getEnv(overrides?: Partial<Record<string, string>>): ApiEnv {
  if (cached && !overrides) return cached;
  const source = { ...process.env, ...overrides };
  const parsed = EnvSchema.parse(source);
  if (!overrides) cached = parsed;
  return parsed;
}

export function resetEnvCache(): void {
  cached = undefined;
}
