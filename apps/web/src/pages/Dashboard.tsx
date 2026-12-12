import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Project, WalletBalance, UserProfile } from "@sumudo27/shared";
import { useAuth } from "../auth/AuthContext";
import { apiFetch, ApiClientError } from "../lib/api";
import "./Dashboard.css";

export function Dashboard() {
  const { accessToken } = useAuth();
  const [me, setMe] = useState<UserProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [wallet, setWallet] = useState<WalletBalance | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;

    (async () => {
      try {
        const [profile, projectList, balance] = await Promise.all([
          apiFetch<UserProfile>("/me", { token: accessToken }),
          apiFetch<{ items: Project[] }>("/projects", { token: accessToken }),
          apiFetch<WalletBalance>("/wallet", { token: accessToken }),
        ]);
        if (cancelled) return;
        setMe(profile);
        setProjects(projectList.items);
        setWallet(balance);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Failed to load dashboard",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  return (
    <div className="dash">
      <header className="dash-header">
        <div>
          <p className="muted">Welcome back</p>
          <h1 className="display">{me?.email ?? "Studio"}</h1>
        </div>
        <Link className="btn" to="/app/projects">
          Open projects
        </Link>
      </header>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="dash-grid">
        <section className="panel dash-card">
          <h2>Projects</h2>
          {loading ? (
            <div className="skeleton" style={{ height: 48 }} />
          ) : (
            <p className="dash-metric">{projects.length}</p>
          )}
          <p className="muted">Owned by you in this environment.</p>
        </section>
        <section className="panel dash-card">
          <h2>Credits</h2>
          {loading ? (
            <div className="skeleton" style={{ height: 48 }} />
          ) : (
            <p className="dash-metric">{wallet?.available ?? 0}</p>
          )}
          <p className="muted">
            Wallet ledger is wired; free credits arrive in S6, purchases in S9.
          </p>
        </section>
        <section className="panel dash-card dash-card-wide">
          <h2>Coming next</h2>
          <ul className="dash-next">
            <li>S2 — Direct-to-S3 multipart upload</li>
            <li>S3 — Claude edit plans + media prep</li>
            <li>S4 — Fargate Spot rendering</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
