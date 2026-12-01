import React, { useMemo } from "react";
import QRCode from "qrcode";
import cuttingMatImg from "../assets/portfolio-v2/cutting-mat.jpg";
import idCardEditedImg from "../assets/portfolio-v2/id-card-edited.png";
import personalPhotoImg from "../macos/assets/personal_1.jpg";
import { PROFILE, SHARED_PROJECTS } from "./portfolioData";
import { trackResumeDownload } from "./visitorTracker";
import "./TactilePortfolioView.css";

const CORE_SDE_IDS = new Set([
  "CentioAI",
  "MealLoop",
  "SPRoadmap",
  "DataMind",
  "PhishGuard",
]);

const ESSENTIAL_STACK_PILLS = [
  "Python",
  "FastAPI",
  "PostgreSQL",
  "SQLAlchemy",
  "Alembic",
  "Pydantic",
  "Pytest",
  "Docker",
  "REST APIs",
  "JWT Auth",
  "React",
  "Git & GitHub",
];

function TechLogoBadge({ name, bg, rotate, zIndex, children }) {
  return (
    <div
      className="pv2-stack-tile"
      title={name}
      style={{
        background: bg,
        transform: `rotate(${rotate}deg)`,
        zIndex,
      }}
    >
      {children}
      <span>{name}</span>
    </div>
  );
}

function getScannableResumeQrUrl() {
  if (typeof window !== "undefined") {
    const { hostname, origin } = window.location;
    if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1") {
      return `${origin}/resume.pdf`;
    }
  }
  return "https://github.com/Pruthvi1755/pruthvi-portfolio/blob/main/src/assets/resume.pdf";
}

function ScannableResumeQR({ url, onClick }) {
  const { size, pathData } = useMemo(() => {
    const qr = QRCode.create(url, { errorCorrectionLevel: "M" });
    const n = qr.modules.size;
    const pad = 3;
    const parts = [];
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (qr.modules.get(r, c)) {
          parts.push(`M${c + pad},${r + pad}h1v1h-1z`);
        }
      }
    }
    return { size: n + pad * 2, pathData: parts.join("") };
  }, [url]);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (typeof onClick === "function") {
          e.preventDefault();
          e.stopPropagation();
          onClick(e);
        }
      }}
      title={`Scan QR to open SDE Resume PDF (${url})`}
      style={{ display: "inline-block", borderRadius: 6, overflow: "hidden" }}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width="116"
        height="116"
        shapeRendering="crispEdges"
        style={{ display: "block", margin: "0 auto", background: "#ffffff" }}
        role="img"
        aria-label={`Scannable QR code opening SDE Resume PDF: ${url}`}
      >
        <rect x="0" y="0" width={size} height={size} fill="#ffffff" />
        <path d={pathData} fill="#073b61" />
      </svg>
    </a>
  );
}

export function TactilePortfolioView({
  onOpenResume,
  sectionRefs = {},
} = {}) {
  const mainProjects = SHARED_PROJECTS.filter((p) => CORE_SDE_IDS.has(p.winId));
  const resumeQrUrl = useMemo(() => getScannableResumeQrUrl(), []);

  const handleOpenResume = (e) => {
    e?.stopPropagation?.();
    trackResumeDownload();
    if (typeof onOpenResume === "function") {
      onOpenResume(e);
      return;
    }
    window.open("/resume.pdf", "_blank", "noopener,noreferrer");
  };

  return (
    <div className="pv2-root">
      <div
        className="pv2-mat-bg"
        style={{ backgroundImage: `url(${cuttingMatImg})` }}
      />
      <div className="pv2-mat-vignette" />

      <div className="pv2-container">
        {/* TOP ROW: Edited East Point Student ID Card + Folder Intro */}
        <section
          className="pv2-hero-grid"
          data-section="overview"
          ref={sectionRefs.overview || null}
        >
          <div className="pv2-lanyard-wrap">
            <div className="pv2-clip-assembly" aria-hidden="true">
              <div className="pv2-lanyard-strap" />
              <div className="pv2-metal-clip" />
            </div>
            <div className="pv2-id-card-frame">
              <img
                src={idCardEditedImg}
                alt="Pruthvi T S East Point College ID Card with updated photo"
                className="pv2-id-card-img"
              />
              <div className="pv2-id-sticker">
                <span>SDE</span>
                <span style={{ color: "#34d399" }}>DEV</span>
              </div>
            </div>
            <div className="pv2-id-caption">Open to SDE & Backend</div>
          </div>

          <div className="pv2-folder">
            <div className="pv2-folder-tab">
              <span>PORTFOLIO.</span>
            </div>

            <div className="pv2-intro-card">
              <div className="pv2-intro-top">
                <div>
                  <div className="pv2-hello">Hello, I&apos;m</div>
                  <h1 className="pv2-name">{PROFILE.name}</h1>
                </div>
                <span className="pv2-role-tag">
                  Software Developer · Python Backend & SDE
                </span>
              </div>

              <p className="pv2-summary">
                Backend-focused 2026 B.E. Computer Science graduate from Bengaluru
                specializing in <strong>Python, FastAPI, PostgreSQL, SQLAlchemy, and React</strong>.
                Experienced building JWT-secured REST APIs, transactional relational schemas,
                automated Pytest suites, and Dockerized full-stack products.
              </p>

              <div className="pv2-status-strip">
                <span className="pv2-status-badge intern">
                  Intern · QSpiders Campus Connect (Jan–May 2026)
                </span>
                <span className="pv2-status-badge">
                  Looking for: SDE-1 & Python Backend Roles
                </span>
              </div>
            </div>

            <div
              className="pv2-folder-lower"
              data-section="experience"
              ref={sectionRefs.experience || null}
            >
              <div className="pv2-intern-note">
                <div className="pv2-intern-label">INTERNSHIP · JAN 2026 – MAY 2026</div>
                <h2 className="pv2-intern-title">
                  Full Stack & Data Science Intern — QSpiders Campus Connect
                </h2>
                <ul className="pv2-intern-bullets">
                  <li>Built and shipped FastAPI REST endpoints backed by PostgreSQL & relational CRUD logic.</li>
                  <li>Integrated React frontends with backend services and verified API contracts using Pytest & Postman.</li>
                  <li>Followed clean Git/GitHub workflows alongside Python, Pandas & Scikit-learn pipelines.</li>
                </ul>
              </div>

              <div className="pv2-sticky-note">
                <div className="pv2-pushpin" aria-hidden="true" />
                <div className="pv2-qr-title">SCAN FOR SDE RESUME PDF</div>
                <ScannableResumeQR url={resumeQrUrl} onClick={handleOpenResume} />
                <button
                  type="button"
                  onClick={handleOpenResume}
                  className="pv2-resume-btn"
                >
                  Open SDE Resume ↗
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* MIDDLE ROW: Phone Profile Card + Image 4 Main Tech Stack Badges */}
        <section
          className="pv2-mid-grid"
          data-section="skills"
          ref={sectionRefs.skills || null}
        >
          <div className="pv2-phone">
            <div className="pv2-phone-screen">
              <div className="pv2-phone-notch" />
              <div className="pv2-phone-header">
                <img
                  src={personalPhotoImg}
                  alt={PROFILE.name}
                  className="pv2-phone-avatar"
                />
                <div>
                  <div className="pv2-phone-handle">@{PROFILE.githubUsername}</div>
                  <div className="pv2-phone-sub">Bengaluru · 2026 B.E. CSE</div>
                </div>
              </div>
              <div style={{ fontSize: "11px", color: "#d1d5db", lineHeight: 1.45 }}>
                Python Backend & SDE builder · FastAPI, PostgreSQL, SQLAlchemy, Pytest, React.
              </div>
              <div className="pv2-phone-metrics">
                <div className="pv2-phone-metric">
                  <strong>5+</strong>
                  <span>SDE Apps</span>
                </div>
                <div className="pv2-phone-metric">
                  <strong>64+</strong>
                  <span>Pytest Tests</span>
                </div>
                <div className="pv2-phone-metric">
                  <strong>SDE-1</strong>
                  <span>Open Now</span>
                </div>
              </div>
              <div className="pv2-phone-actions">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pv2-phone-link"
                >
                  GitHub ↗
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pv2-phone-link secondary"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>

          <div className="pv2-stack-stage">
            <div className="pv2-torn-banner">THE TECH STACK</div>
            <div className="pv2-stack-row">
              {/* Python */}
              <TechLogoBadge
                name="Python"
                bg="linear-gradient(145deg, #1d3557, #0f172a)"
                rotate={-8}
                zIndex={2}
              >
                <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
                  <path fill="#3776AB" d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9l.1 2h4.2v.6H6.1S3 6.2 3 10.6c0 4.4 2.7 4.2 2.7 4.2h1.6v-2s-.1-2.7 2.7-2.7h4.6s2.6 0 2.6-2.5V4.4S17.6 2 11.9 2Zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z" />
                  <path fill="#FFD43B" d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9l-.1-2h-4.2v-.6h5.9s3.1.3 3.1-4.1c0-4.4-2.7-4.2-2.7-4.2h-1.6v2s.1 2.7-2.7 2.7H9.4s-2.6 0-2.6 2.5v3.2S6.4 22 12.1 22Zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z" />
                </svg>
              </TechLogoBadge>

              {/* FastAPI */}
              <TechLogoBadge
                name="FastAPI"
                bg="linear-gradient(145deg, #00a896, #007f6e)"
                rotate={5}
                zIndex={4}
              >
                <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#ffffff" />
                  <path fill="#009688" d="M12.8 5.2 7.4 13h4.1l-.8 5.8L16.6 11h-4.1l.3-5.8Z" />
                </svg>
              </TechLogoBadge>

              {/* PostgreSQL */}
              <TechLogoBadge
                name="PostgreSQL"
                bg="linear-gradient(145deg, #336791, #1e3f5a)"
                rotate={-5}
                zIndex={5}
              >
                <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <ellipse cx="12" cy="6.5" rx="7" ry="3" />
                  <path d="M5 6.5v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5" />
                  <path d="M5 11.5v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5" />
                </svg>
              </TechLogoBadge>

              {/* React */}
              <TechLogoBadge
                name="React"
                bg="linear-gradient(145deg, #1f242d, #0d1117)"
                rotate={6}
                zIndex={4}
              >
                <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#61DAFB" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="12" cy="12" r="2" fill="#61DAFB" stroke="none" />
                  <ellipse cx="12" cy="12" rx="9" ry="3.6" />
                  <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" />
                  <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" />
                </svg>
              </TechLogoBadge>

              {/* Docker */}
              <TechLogoBadge
                name="Docker"
                bg="linear-gradient(145deg, #0ea5e9, #0369a1)"
                rotate={-6}
                zIndex={3}
              >
                <svg viewBox="0 0 24 24" width="32" height="32" fill="#ffffff" aria-hidden="true">
                  <path d="M13 6h2.5v2.2H13V6Zm-3.2 0h2.5v2.2H9.8V6Zm-3.2 0h2.5v2.2H6.6V6Zm3.2-3h2.5v2.2H9.8V3Zm3.2 0h2.5v2.2H13V3Zm7.5 6.8c-.4-.3-1.4-.4-2.2-.2-.2-1-.9-1.8-1.6-2.3l-.3-.2-.2.3c-.4.6-.5 1.5-.3 2.2-.5.2-1.1.3-1.6.3H3.4l-.1.4c-.3 1.7.1 3.7 1.2 5 1.1 1.4 2.8 2 5 2 4.3 0 7.7-2 9.4-5.9.8 0 2.3.1 3-1.1l.2-.3-.6-.2Z" />
                </svg>
              </TechLogoBadge>

              {/* GitHub */}
              <TechLogoBadge
                name="GitHub"
                bg="linear-gradient(145deg, #24292f, #0d1117)"
                rotate={7}
                zIndex={5}
              >
                <svg viewBox="0 0 24 24" width="32" height="32" fill="#ffffff" aria-hidden="true">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.16c-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.07.78 2.15v3.19c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
              </TechLogoBadge>
            </div>

            <div className="pv2-stack-pills">
              {ESSENTIAL_STACK_PILLS.map((tech) => (
                <span key={tech} className="pv2-stack-pill">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* MAIN SDE PROJECTS */}
        <section
          data-section="featured"
          ref={sectionRefs.featured || null}
        >
          <div className="pv2-projects-header">
            <div className="pv2-torn-banner" style={{ marginBottom: 14 }}>
              SDE MAIN PROJECTS
            </div>
          </div>

          <div className="pv2-projects-grid">
            {mainProjects.map((project) => (
              <article key={project.winId} className="pv2-project-card">
                <div>
                  <span className="pv2-project-cat">{project.category}</span>
                  <h3 className="pv2-project-title">{project.name}</h3>
                  <p className="pv2-project-desc">{project.tagline}</p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="pv2-project-tech">
                    {project.tech.slice(0, 6).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="pv2-project-links">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pv2-btn-live"
                      >
                        Live Demo ↗
                      </a>
                    ) : null}
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pv2-btn-code"
                    >
                      GitHub ↗
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* BOTTOM TORN-PAPER CONTACT CARD */}
        <section
          className="pv2-contact-card"
          data-section="contact"
          ref={sectionRefs.contact || null}
        >
          <div className="pv2-paperclip" aria-hidden="true" />
          <h2 className="pv2-contact-title">Contact*</h2>
          <div className="pv2-contact-grid">
            <a href={`mailto:${PROFILE.email}`} className="pv2-contact-item">
              <strong>Email /</strong> {PROFILE.email}
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pv2-contact-item"
            >
              <strong>GitHub /</strong> @{PROFILE.githubUsername}
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pv2-contact-item"
            >
              <strong>LinkedIn /</strong> Pruthvi T S
            </a>
            <a
              href={PROFILE.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pv2-contact-item"
            >
              <strong>LeetCode /</strong> {PROFILE.leetcodeHandle}
            </a>
          </div>
          <div style={{ marginTop: 10, fontSize: "11px", fontWeight: 700, color: "#065f46" }}>
            Role Preference: {PROFILE.availability}
          </div>
        </section>
      </div>
    </div>
  );
}
