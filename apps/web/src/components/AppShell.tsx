import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { BrandLogo } from "./BrandLogo";
import "./AppShell.css";

const nav = [
  { to: "/app", label: "Dashboard", end: true },
  { to: "/app/projects", label: "Projects" },
  { to: "/app/settings", label: "Settings" },
];

export function AppShell() {
  const { user, signOut } = useAuth();

  return (
    <div className="shell">
      <aside className="shell-sidebar" aria-label="Primary">
        <div className="shell-brand">
          <BrandLogo to="/app" size={56} />
          <p className="shell-slice">Creative studio · S1</p>
        </div>
        <nav className="shell-nav">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              {...(item.end ? { end: true } : {})}
              className={({ isActive }) =>
                isActive ? "shell-link active" : "shell-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="shell-footer">
          <div className="shell-user muted">{user?.email ?? user?.username}</div>
          <button type="button" className="btn btn-ghost" onClick={signOut}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="shell-main fade-up">
        <Outlet />
      </main>
    </div>
  );
}
