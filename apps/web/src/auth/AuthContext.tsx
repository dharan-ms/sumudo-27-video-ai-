import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { config } from "../lib/config";

type AuthUser = {
  username: string;
  email?: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  accessToken: string | null;
  loading: boolean;
  authConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  /** Local/dev only — uses API AUTH_TEST_MODE tokens when Cognito is unset. */
  useDevSession: (email: string) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type CognitoModule = typeof import("amazon-cognito-identity-js");

async function loadCognito(): Promise<CognitoModule> {
  return import("amazon-cognito-identity-js");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!config.authConfigured) {
        const saved = localStorage.getItem("sumudo27.devSession");
        if (saved) {
          try {
            const parsed = JSON.parse(saved) as {
              email: string;
              token: string;
            };
            if (!cancelled) {
              setUser({ username: parsed.email, email: parsed.email });
              setAccessToken(parsed.token);
            }
          } catch {
            localStorage.removeItem("sumudo27.devSession");
          }
        }
        if (!cancelled) setLoading(false);
        return;
      }

      try {
        const cognito = await loadCognito();
        const pool = new cognito.CognitoUserPool({
          UserPoolId: config.userPoolId,
          ClientId: config.clientId,
        });
        const current = pool.getCurrentUser();
        if (!current) {
          if (!cancelled) setLoading(false);
          return;
        }

        current.getSession((err, session) => {
          if (cancelled) return;
          if (err || !session?.isValid()) {
            setLoading(false);
            return;
          }
          setUser({ username: current.getUsername() });
          setAccessToken(session.getAccessToken().getJwtToken());
          setLoading(false);
        });
      } catch (err) {
        console.error("Failed to restore Cognito session", err);
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!config.authConfigured) {
      throw new Error(
        "Cognito is not configured. Set VITE_COGNITO_* or use local dev session.",
      );
    }

    const cognito = await loadCognito();
    const pool = new cognito.CognitoUserPool({
      UserPoolId: config.userPoolId,
      ClientId: config.clientId,
    });

    await new Promise<void>((resolve, reject) => {
      const cognitoUser = new cognito.CognitoUser({
        Username: email,
        Pool: pool,
      });
      const authDetails = new cognito.AuthenticationDetails({
        Username: email,
        Password: password,
      });

      cognitoUser.authenticateUser(authDetails, {
        onSuccess: (session) => {
          setUser({ username: email, email });
          setAccessToken(session.getAccessToken().getJwtToken());
          resolve();
        },
        onFailure: (err) => reject(err),
        mfaRequired: () =>
          reject(
            new Error(
              "MFA challenge required. Complete MFA in Cognito Hosted UI for now.",
            ),
          ),
        totpRequired: () =>
          reject(
            new Error(
              "TOTP MFA required. Complete MFA setup before signing in via SPA.",
            ),
          ),
      });
    });
  }, []);

  const signOut = useCallback(() => {
    void (async () => {
      if (config.authConfigured) {
        try {
          const cognito = await loadCognito();
          const pool = new cognito.CognitoUserPool({
            UserPoolId: config.userPoolId,
            ClientId: config.clientId,
          });
          pool.getCurrentUser()?.signOut();
        } catch {
          // ignore
        }
      }
      localStorage.removeItem("sumudo27.devSession");
      setUser(null);
      setAccessToken(null);
    })();
  }, []);

  const useDevSession = useCallback((email: string) => {
    const sub = email.replace(/[^a-zA-Z0-9]/g, "-") || "dev-user";
    const payload = btoa(JSON.stringify({ sub, email, groups: [] }))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const token = `test.${payload}`;
    localStorage.setItem(
      "sumudo27.devSession",
      JSON.stringify({ email, token }),
    );
    setUser({ username: email, email });
    setAccessToken(token);
  }, []);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      loading,
      authConfigured: config.authConfigured,
      signIn,
      signOut,
      useDevSession,
    }),
    [user, accessToken, loading, signIn, signOut, useDevSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
