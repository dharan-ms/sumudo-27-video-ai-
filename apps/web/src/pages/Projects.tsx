import { useEffect, useState, type FormEvent } from "react";
import type { Project } from "@sumudo27/shared";
import { useAuth } from "../auth/AuthContext";
import { apiFetch, ApiClientError } from "../lib/api";
import "./Projects.css";

export function Projects() {
  const { accessToken } = useAuth();
  const [items, setItems] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  async function load() {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ items: Project[] }>("/projects", {
        token: accessToken,
      });
      setItems(res.items);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to load projects",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!accessToken) return;
    setCreating(true);
    setError(null);
    try {
      await apiFetch<Project>("/projects", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
        }),
      });
      setName("");
      setDescription("");
      await load();
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to create project",
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="projects">
      <header className="projects-header">
        <div>
          <h1>Projects</h1>
          <p className="muted">Create and manage video projects. Upload arrives in S2.</p>
        </div>
      </header>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <form className="panel projects-form" onSubmit={onCreate}>
        <h2>New project</h2>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            required
            placeholder="Product launch cut"
          />
        </div>
        <div className="field">
          <label htmlFor="description">Description (optional)</label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            placeholder="Brief for the edit"
          />
        </div>
        <button className="btn" type="submit" disabled={creating}>
          {creating ? "Creating…" : "Create project"}
        </button>
      </form>

      <section className="projects-list">
        {loading ? (
          <div className="skeleton" style={{ height: 96 }} />
        ) : items.length === 0 ? (
          <div className="panel projects-empty">
            <h2>No projects yet</h2>
            <p className="muted">Create your first project to get started.</p>
          </div>
        ) : (
          items.map((project) => (
            <article key={project.projectId} className="panel projects-item">
              <div>
                <h3>{project.name}</h3>
                {project.description ? (
                  <p className="muted">{project.description}</p>
                ) : null}
              </div>
              <div className="projects-meta muted">
                <span className="badge">{project.status}</span>
                <span>{new Date(project.createdAt).toLocaleString()}</span>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
