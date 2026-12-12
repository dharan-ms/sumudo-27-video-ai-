import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import { unauthorized } from "@sumudo27/shared";
import { getEnv } from "../env.js";

export type AuthClaims = {
  sub: string;
  email?: string;
  groups: string[];
  tokenUse?: string;
  clientId?: string;
  raw: JWTPayload;
};

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function getJwks(issuer: string) {
  const existing = jwksCache.get(issuer);
  if (existing) return existing;
  const jwks = createRemoteJWKSet(
    new URL(`${issuer}/.well-known/jwks.json`),
  );
  jwksCache.set(issuer, jwks);
  return jwks;
}

/**
 * Dual validation: API Gateway JWT authorizer already checked the token,
 * but Lambda re-validates issuer/audience/claims for defense in depth.
 */
export async function verifyAccessToken(token: string): Promise<AuthClaims> {
  const env = getEnv();

  if (env.AUTH_TEST_MODE === "true") {
    return verifyTestToken(token);
  }

  if (!env.COGNITO_ISSUER || !env.COGNITO_CLIENT_ID) {
    throw unauthorized("Auth is not configured");
  }

  // Cognito access tokens use `client_id` (not `aud`); id tokens use `aud`.
  const { payload } = await jwtVerify(token, getJwks(env.COGNITO_ISSUER), {
    issuer: env.COGNITO_ISSUER,
  }).catch(() => {
    throw unauthorized("Invalid or expired token");
  });

  const clientId =
    typeof payload.client_id === "string"
      ? payload.client_id
      : typeof payload.aud === "string"
        ? payload.aud
        : Array.isArray(payload.aud)
          ? payload.aud.find((a): a is string => typeof a === "string")
          : undefined;

  if (clientId !== env.COGNITO_CLIENT_ID) {
    throw unauthorized("Token audience mismatch");
  }

  const sub = payload.sub;
  if (!sub) throw unauthorized("Token missing subject");

  const groups = extractGroups(payload);
  const email =
    typeof payload.email === "string"
      ? payload.email
      : typeof payload["cognito:username"] === "string"
        ? payload["cognito:username"]
        : undefined;

  return {
    sub,
    ...(email !== undefined ? { email } : {}),
    groups,
    ...(typeof payload.token_use === "string"
      ? { tokenUse: payload.token_use }
      : {}),
    ...(clientId !== undefined ? { clientId } : {}),
    raw: payload,
  };
}

function extractGroups(payload: JWTPayload): string[] {
  const claim = payload["cognito:groups"];
  if (Array.isArray(claim)) {
    return claim.filter((g): g is string => typeof g === "string");
  }
  return [];
}

/** Deterministic test tokens: `test.<base64url(json)>` — AUTH_TEST_MODE only. */
function verifyTestToken(token: string): AuthClaims {
  if (!token.startsWith("test.")) {
    throw unauthorized("Invalid test token");
  }
  try {
    const json = Buffer.from(token.slice(5), "base64url").toString("utf8");
    const body = JSON.parse(json) as {
      sub?: string;
      email?: string;
      groups?: string[];
    };
    if (!body.sub) throw new Error("missing sub");
    return {
      sub: body.sub,
      email: body.email ?? `${body.sub}@example.com`,
      groups: body.groups ?? [],
      tokenUse: "access",
      clientId: "test-client",
      raw: body as JWTPayload,
    };
  } catch {
    throw unauthorized("Invalid test token");
  }
}

export function mintTestToken(claims: {
  sub: string;
  email?: string;
  groups?: string[];
}): string {
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `test.${payload}`;
}
