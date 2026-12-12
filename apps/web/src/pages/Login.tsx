import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { BrandLogo } from "../components/BrandLogo";
import "./Auth.css";

export function Login() {
  const { signIn, useDevSession, authConfigured, user, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/app" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (authConfigured) {
        await signIn(email.trim(), password);
      } else {
        useDevSession(email.trim() || "creator@example.com");
      }
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card panel fade-up" onSubmit={onSubmit}>
        <BrandLogo to="/" size={56} />
        <h1>Sign in</h1>
        <p className="muted">
          {authConfigured
            ? "Use your Cognito credentials. MFA challenges may require Hosted UI."
            : "Local mode: Cognito env vars are unset. Dev session tokens talk to the local API (AUTH_TEST_MODE)."}
        </p>

        {error ? <div className="alert alert-error">{error}</div> : null}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required={authConfigured}
            placeholder="you@studio.com"
          />
        </div>

        {authConfigured ? (
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        ) : null}

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Signing in…" : authConfigured ? "Sign in" : "Continue locally"}
        </button>

        <p className="auth-foot muted">
          Public self-signup arrives in S6.{" "}
          <Link to="/register">Request access</Link> · <Link to="/">Home</Link>
        </p>
      </form>
    </div>
  );
}
