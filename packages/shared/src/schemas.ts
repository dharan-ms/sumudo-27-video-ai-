import { z } from "zod";

export const CognitoGroups = z.enum(["admin", "staff"]);
export type CognitoGroup = z.infer<typeof CognitoGroups>;

export const UserProfileSchema = z.object({
  userId: z.string().min(1),
  email: z.string().email(),
  displayName: z.string().min(1).max(120).optional(),
  groups: z.array(CognitoGroups).default([]),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const CreateProjectInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional(),
});
export type CreateProjectInput = z.infer<typeof CreateProjectInputSchema>;

export const ProjectSchema = z.object({
  projectId: z.string().min(1),
  ownerId: z.string().min(1),
  name: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Project = z.infer<typeof ProjectSchema>;

export const WalletBalanceSchema = z.object({
  ownerId: z.string().min(1),
  available: z.number().int().nonnegative(),
  held: z.number().int().nonnegative(),
  updatedAt: z.string().datetime(),
});
export type WalletBalance = z.infer<typeof WalletBalanceSchema>;

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string().optional(),
  }),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("sumudo27-api"),
  slice: z.literal("S1"),
  timestamp: z.string().datetime(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
