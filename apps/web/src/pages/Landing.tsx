import { Link } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import "./Landing.css";

const showcase = [
  {
    title: "Natural-language edits",
    meta: "Claude plans",
    image: "/images/pin-editor-mind.png",
    alt: "Editor UI inside a silhouette — AI-guided creative mind",
  },
  {
    title: "Validated timelines",
    meta: "Schema-safe",
    image: "/images/pin-creative-tools.png",
    alt: "Hand holding a creative tools palette",
  },
  {
    title: "Fargate Spot render",
    meta: "Coming S4",
    image: "/images/pin-ai-control.png",
    alt: "Hand directing a grid of screens — render control",
  },
  {
    title: "Credit wallet",
    meta: "Ledger-ready",
    image: "/images/pin-code-surf.png",
    alt: "Pixel character surfing a data wave of code",
  },
];

const pipeline = [
  {
    step: "01",
    title: "Create a project",
    body: "Sign in securely, open the studio, and start a named video project.",
    status: "Live · S1",
  },
  {
    step: "02",
    title: "Upload source media",
    body: "Browser uploads straight to private S3 with presigned multipart URLs.",
    status: "Coming · S2",
  },
  {
    step: "03",
    title: "Describe the edit",
    body: "Write natural-language instructions. Claude returns structured timeline.json.",
    status: "Coming · S3",
  },
  {
    step: "04",
    title: "Review and revise",
    body: "Inspect the plan, request revisions, then approve an immutable version.",
    status: "Coming · S5",
  },
  {
    step: "05",
    title: "Render and download",
    body: "Credits are held, Fargate Spot runs FFmpeg, then you download via a secure URL.",
    status: "Coming · S4",
  },
];

const audiences = [
  {
    title: "Creators",
    body: "Ship social cuts faster with AI plans that stay editable and reviewable.",
    image: "/images/brand-creators.jpg",
    alt: "Creator filming in a dark studio with orange rim light",
  },
  {
    title: "Teams",
    body: "Shared projects, roles, and workspace isolation arrive with team workspaces.",
    image: "/images/brand-teams.jpg",
    alt: "Creative team collaborating at dual monitors",
  },
  {
    title: "Operators",
    body: "Admin and staff tools for users, jobs, costs, and ledger visibility.",
    image: "/images/brand-operators.jpg",
    alt: "Operators monitoring platform screens in a control room",
  },
];

const security = [
  {
    title: "Private by default",
    body: "Private S3 buckets, CloudFront OAC, and JWT checks at API Gateway and Lambda.",
  },
  {
    title: "Cost controls",
    body: "Credit holds before billable work, max three renders, budgets at $100 / $150.",
  },
  {
    title: "Least privilege",
    body: "SSM for secrets, KMS for BYO Claude keys, WAF and rate limits in hardening.",
  },
];

const roadmap = [
  { slice: "S1", label: "Foundation", note: "Auth, API, projects, CloudFront" },
  { slice: "S2", label: "Upload", note: "Presigned multipart to S3" },
  { slice: "S3", label: "AI plans", note: "Claude + media prep" },
  { slice: "S4", label: "Render", note: "Fargate Spot + FFmpeg" },
  { slice: "S5", label: "Revise", note: "Plan versions + preview" },
  { slice: "S6", label: "Signup", note: "Self-signup + free credits" },
  { slice: "S7–S12", label: "Scale", note: "Roles, admin, billing, teams, WAF" },
];

export function Landing() {
  return (
    <div className="hf-landing">
      <header className="hf-nav">
        <BrandLogo to="/" size={72} className="brand-logo--nav" />
        <div className="hf-nav-actions">
          <a className="hf-nav-link" href="#how">
            How it works
          </a>
          <a className="hf-nav-link" href="#roadmap">
            Roadmap
          </a>
          <Link className="btn" to="/login">
            Get started
          </Link>
        </div>
      </header>

      <section className="hf-hero-shell" aria-label="Hero">
        <div className="hf-hero-media" aria-hidden="true">
          <video
            className="hf-hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          >
            <source src="/videos/hero-bg.mp4?v=2" type="video/mp4" />
          </video>
          <div className="hf-hero-overlay" />
        </div>
        <div className="hf-hero float-in">
          <div className="hf-hero-copy">
            <p className="hf-kicker">AI-native video studio</p>
            <h1 className="display hf-title">
              Edit with intent.
              <br />
              Ship polished cuts.
            </h1>
            <p className="hf-sub muted">
              Sumudo27 turns natural-language instructions into validated editing
              plans, then renders production MP4s — built for creators, teams, and
              operators on AWS.
            </p>
            <div className="hf-cta">
              <Link className="btn" to="/login">
                Enter studio
              </Link>
              <a className="btn btn-soft" href="#pipeline">
                See the pipeline
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="hf-marquee fade-up" aria-label="Feature showcase">
        <div className="hf-marquee-track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="hf-marquee-group"
              aria-hidden={copy === 1 ? true : undefined}
            >
              {showcase.map((item) => (
                <article key={`${copy}-${item.title}`} className="hf-card">
                  <div className="hf-card-media">
                    <img
                      src={item.image}
                      alt={copy === 0 ? item.alt : ""}
                      loading="lazy"
                    />
                    <div className="hf-card-shade" aria-hidden />
                  </div>
                  <div className="hf-card-meta">
                    <span className="badge">{item.meta}</span>
                    <h2>{item.title}</h2>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section id="models" className="hf-section fade-up">
        <div className="hf-section-head">
          <p className="hf-kicker">Now shipping</p>
          <h2>Foundation is ready</h2>
          <p className="muted">
            Slice 1 delivers auth, projects, and the AWS control plane. Later
            slices add upload, AI plans, and rendering — labeled honestly, not
            mocked as finished.
          </p>
        </div>
        <div className="hf-chips">
          <div className="hf-chip">
            <strong>S1 live</strong>
            <span>Cognito · HTTP API · Hono Lambda · DynamoDB · CloudFront</span>
          </div>
          <div className="hf-chip">
            <strong>Next up</strong>
            <span>S3 upload · Claude plans · Fargate Spot render</span>
          </div>
        </div>
      </section>

      <section id="pipeline" className="hf-section fade-up">
        <div className="hf-section-head">
          <p className="hf-kicker">Pipeline</p>
          <h2>From raw footage to final MP4</h2>
          <p className="muted">
            One continuous workflow designed for AWS serverless — credits held
            before billable work, plans validated before render.
          </p>
        </div>
        <ol className="hf-steps">
          {pipeline.map((item) => (
            <li key={item.step} className="hf-step">
              <div className="hf-step-num">{item.step}</div>
              <div className="hf-step-body">
                <div className="hf-step-top">
                  <h3>{item.title}</h3>
                  <span className="hf-step-status">{item.status}</span>
                </div>
                <p className="muted">{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="how" className="hf-section fade-up">
        <div className="hf-section-head">
          <p className="hf-kicker">Built for</p>
          <h2>Creators, teams, and operators</h2>
          <p className="muted">
            One studio surface with clear role boundaries — Cognito admin/staff
            stay separate from workspace roles.
          </p>
        </div>
        <div className="hf-audience">
          {audiences.map((item) => (
            <article key={item.title} className="hf-audience-card">
              <div className="hf-audience-media">
                <img src={item.image} alt={item.alt} loading="lazy" />
                <div className="hf-card-shade" aria-hidden />
              </div>
              <div className="hf-audience-copy">
                <h3>{item.title}</h3>
                <p className="muted">{item.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="hf-section hf-section-alt fade-up">
        <div className="hf-section-head">
          <p className="hf-kicker">Platform</p>
          <h2>Security and cost discipline</h2>
          <p className="muted">
            Architecture choices that keep media private and spend visible —
            without pretending every control is live in Slice 1.
          </p>
        </div>
        <div className="hf-security">
          {security.map((item) => (
            <article key={item.title} className="hf-security-card">
              <h3>{item.title}</h3>
              <p className="muted">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="roadmap" className="hf-section fade-up">
        <div className="hf-section-head">
          <p className="hf-kicker">Roadmap</p>
          <h2>Twelve slices to production</h2>
          <p className="muted">
            Exact delivery sequence from the architecture roadmap. Phase 4
            publishing and dubbing stay outside the initial release.
          </p>
        </div>
        <div className="hf-roadmap">
          {roadmap.map((item) => (
            <article key={item.slice} className="hf-roadmap-item">
              <span className="hf-roadmap-slice">{item.slice}</span>
              <h3>{item.label}</h3>
              <p className="muted">{item.note}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="hf-cta-band fade-up">
        <div className="hf-cta-band-inner">
          <h2>Ready to open the studio?</h2>
          <p className="muted">
            Sign in locally today. Public self-signup and free monthly credits
            arrive in Slice 6.
          </p>
          <div className="hf-cta">
            <Link className="btn" to="/login">
              Enter studio
            </Link>
            <Link className="btn btn-soft" to="/register">
              Request access
            </Link>
          </div>
        </div>
      </section>

      <footer className="hf-footer-wide">
        <div className="hf-footer-grid">
          <div>
            <BrandLogo to="/" size={40} />
            <p className="muted hf-footer-blurb">
              AI video editing SaaS on AWS serverless — region ap-south-1.
            </p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="#pipeline">Pipeline</a>
            <a href="#roadmap">Roadmap</a>
            <Link to="/login">Studio login</Link>
          </div>
          <div>
            <h4>Stack</h4>
            <span>React · Hono · CDK</span>
            <span>Cognito · DynamoDB · S3</span>
            <span>Claude · FFmpeg · Fargate</span>
          </div>
          <div>
            <h4>Status</h4>
            <span>Slice 1 foundation</span>
            <span>No production deploy yet</span>
            <span>Local AUTH_TEST_MODE</span>
          </div>
        </div>
        <div className="hf-footer-bottom muted">
          <span>© {new Date().getFullYear()} Sumudo27</span>
          <span>ap-south-1 · serverless</span>
        </div>
      </footer>
    </div>
  );
}
