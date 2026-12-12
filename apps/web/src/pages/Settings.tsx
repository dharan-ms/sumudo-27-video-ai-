import { useAuth } from "../auth/AuthContext";
import { config } from "../lib/config";
import "./Settings.css";

export function Settings() {
  const { user, authConfigured } = useAuth();

  return (
    <div className="settings">
      <header>
        <h1>Account settings</h1>
        <p className="muted">Profile and environment details for this Slice 1 build.</p>
      </header>

      <section className="panel settings-card">
        <h2>Profile</h2>
        <dl className="settings-dl">
          <div>
            <dt>Email / username</dt>
            <dd>{user?.email ?? user?.username ?? "—"}</dd>
          </div>
          <div>
            <dt>Auth mode</dt>
            <dd>{authConfigured ? "Amazon Cognito" : "Local AUTH_TEST_MODE"}</dd>
          </div>
        </dl>
      </section>

      <section className="panel settings-card">
        <h2>Environment</h2>
        <dl className="settings-dl">
          <div>
            <dt>Region</dt>
            <dd>{config.region}</dd>
          </div>
          <div>
            <dt>API</dt>
            <dd>{config.apiBaseUrl}</dd>
          </div>
        </dl>
        <p className="muted settings-note">
          API key settings (BYO Claude) arrive in S11. Billing and team workspace
          settings arrive in S9–S10. Those controls are not shown as fake buttons here.
        </p>
      </section>
    </div>
  );
}
