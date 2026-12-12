import { Link } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import "./Auth.css";

/** Self-signup is intentionally disabled until S6. */
export function Register() {
  return (
    <div className="auth-page">
      <div className="auth-card panel fade-up">
        <BrandLogo to="/" size={56} />
        <h1>Registration closed</h1>
        <p className="muted">
          Public Cognito self-signup and free monthly credits ship in Slice 6.
          Until then, accounts are created by administrators only.
        </p>
        <div className="alert">
          This screen is honest about capability — registration is not mocked as complete.
        </div>
        <div className="auth-actions">
          <Link className="btn" to="/login">
            Sign in
          </Link>
          <Link className="btn btn-ghost" to="/">
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
