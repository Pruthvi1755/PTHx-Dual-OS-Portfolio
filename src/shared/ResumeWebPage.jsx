import React from "react";
import { PROFILE } from "./portfolioData";
import { trackResumeDownload, useVisitorCounter } from "./visitorTracker";
import "./ResumeWebPage.css";

/**
 * Mobile- and Brave-friendly HTML resume view served at /resume
 * with direct PDF download and print support.
 */
export function ResumeWebPage({ onBack }) {
  useVisitorCounter();

  const handleDownloadClick = () => {
    trackResumeDownload();
  };

  return (
    <div className="rwp-shell">
      <header className="rwp-toolbar no-print">
        <button
          type="button"
          className="rwp-btn secondary"
          onClick={() => {
            if (typeof onBack === "function") {
              onBack();
            } else {
              window.location.assign("/");
            }
          }}
        >
          ← Portfolio
        </button>

        <div className="rwp-toolbar-actions">
          <button
            type="button"
            className="rwp-btn secondary"
            onClick={() => window.print()}
          >
            Print
          </button>
          <a
            href="/resume.pdf"
            download="Pruthvi_TS_Resume.pdf"
            className="rwp-btn primary"
            onClick={handleDownloadClick}
          >
            Download PDF ↓
          </a>
        </div>
      </header>

      <main className="rwp-main">
        <article className="rwp-sheet" aria-label="Pruthvi T S Resume">
          <header className="rwp-header">
            <h1 className="rwp-name">Pruthvi T S</h1>
            <p className="rwp-role">Python Backend Developer | Software Engineer (SDE-1)</p>
            <div className="rwp-contact-line">
              <span>Bengaluru, India</span>
              <span aria-hidden="true">|</span>
              <a href="tel:+917975335900">+91 79753 35900</a>
              <span aria-hidden="true">|</span>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              <span aria-hidden="true">|</span>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                linkedin.com/in/PruthviTS
              </a>
              <span aria-hidden="true">|</span>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                github.com/Pruthvi1755
              </a>
            </div>
          </header>

          <section className="rwp-section">
            <h2 className="rwp-section-title">Summary</h2>
            <p className="rwp-paragraph">
              Backend-focused Computer Science graduate (2026) with a 5-month full-stack
              internship and two deployed projects built with Python, FastAPI, and PostgreSQL.
              Experienced in designing secure REST APIs (JWT auth), writing automated tests
              (48 Pytest tests), and containerizing services with Docker. Seeking an SDE-1 /
              Python Backend Developer role in Bengaluru.
            </p>
          </section>

          <section className="rwp-section">
            <h2 className="rwp-section-title">Technical Skills</h2>
            <ul className="rwp-skills-list">
              <li>
                <strong>Languages:</strong> Python, SQL, JavaScript
              </li>
              <li>
                <strong>Backend:</strong> FastAPI, REST API Design, JWT Authentication,
                SQLAlchemy, Alembic, OpenAPI/Swagger
              </li>
              <li>
                <strong>Databases:</strong> PostgreSQL, Oracle SQL
              </li>
              <li>
                <strong>Testing &amp; DevOps:</strong> Pytest, Postman, Docker, Git, GitHub, CI/CD
              </li>
              <li>
                <strong>Frontend:</strong> React.js, HTML5, CSS3
              </li>
              <li>
                <strong>AI / Data:</strong> Ollama (LLM integration), Prompt Engineering, Pandas,
                Scikit-learn
              </li>
              <li>
                <strong>Fundamentals:</strong> Data Structures &amp; Algorithms, OOP, DBMS, SDLC,
                Debugging
              </li>
            </ul>
          </section>

          <section className="rwp-section">
            <h2 className="rwp-section-title">Experience</h2>
            <div className="rwp-entry">
              <div className="rwp-entry-head">
                <div>
                  <strong>Full Stack Developer Intern</strong> – QSpiders Campus Connect
                </div>
                <div className="rwp-entry-right">
                  <span>Jan 2026 – May 2026</span>
                  <span className="rwp-italic">Bengaluru, India</span>
                </div>
              </div>
              <ul className="rwp-bullets">
                <li>
                  Built and shipped REST API endpoints in <strong>FastAPI</strong> backed by{" "}
                  <strong>PostgreSQL</strong>, implementing CRUD operations and database logic for
                  a full-stack web application.
                </li>
                <li>
                  Integrated <strong>React</strong> frontend components with backend services,
                  delivering complete end-to-end features across the UI, API, and database layers.
                </li>
                <li>
                  Tested APIs with <strong>Postman</strong> and <strong>Pytest</strong>, debugged
                  and fixed defects, and followed Git-based version control workflows.
                </li>
              </ul>
            </div>
          </section>

          <section className="rwp-section">
            <h2 className="rwp-section-title">Projects</h2>

            <div className="rwp-entry">
              <div className="rwp-entry-head">
                <div>
                  <strong>Cento.ai</strong> – Smart Expense Tracker &amp; Analytics Platform
                </div>
                <div className="rwp-entry-links">
                  <a
                    href="https://centio-ai-expense-tracker.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live Demo
                  </a>
                  <span aria-hidden="true">|</span>
                  <a
                    href="https://github.com/Pruthvi1755/Centio.ai---Expense-Tracker"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                </div>
              </div>
              <ul className="rwp-bullets">
                <li>
                  Built a production-style expense tracker backend with <strong>FastAPI</strong>,{" "}
                  <strong>SQLAlchemy</strong>, and <strong>PostgreSQL</strong>; secured with{" "}
                  <strong>JWT access/refresh tokens</strong> and versioned schema changes with{" "}
                  <strong>Alembic</strong> migrations.
                </li>
                <li>
                  Developed an analytics engine with <strong>z-score anomaly detection</strong> to
                  flag unusual spending and <strong>linear-regression forecasting</strong> to
                  predict future expenses; added CSV, Excel, and PDF report export.
                </li>
                <li>
                  Wrote <strong>48 passing Pytest tests</strong> covering APIs and business logic;
                  containerized with <strong>Docker</strong>. Frontend in <strong>React (Vite)</strong>.
                </li>
              </ul>
            </div>

            <div className="rwp-entry">
              <div className="rwp-entry-head">
                <div>
                  <strong>MealLoop</strong> – Surplus Food Discovery &amp; Reservation Marketplace
                </div>
                <div className="rwp-entry-links">
                  <a
                    href="https://meal-loop-seven.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live Demo
                  </a>
                  <span aria-hidden="true">|</span>
                  <a
                    href="https://github.com/Pruthvi1755/Meal_Loop"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                </div>
              </div>
              <ul className="rwp-bullets">
                <li>
                  Developed a full-stack marketplace connecting customers with local food businesses
                  to discover and reserve surplus meals at discounted prices.
                </li>
                <li>
                  Built database-backed customer and business dashboards with{" "}
                  <strong>inventory management</strong>, <strong>reservation workflows</strong>,
                  dynamic pickup codes, and reservation cancellation.
                </li>
                <li>
                  Implemented backend APIs, <strong>user authentication</strong>, reservation
                  management, and <strong>real-time inventory updates</strong>.
                </li>
                <li>
                  Deployed the frontend and backend to cloud platforms, integrating a production
                  database for end-to-end functionality.
                </li>
              </ul>
            </div>
          </section>

          <section className="rwp-section">
            <h2 className="rwp-section-title">Education</h2>
            <div className="rwp-entry-head">
              <div>
                <strong>East Point College of Engineering and Technology, Bengaluru</strong>
                <div className="rwp-italic">B.E. in Computer Science Engineering</div>
              </div>
              <div className="rwp-entry-right">2022 – 2026</div>
            </div>
          </section>

          <section className="rwp-section">
            <h2 className="rwp-section-title">Additional</h2>
            <ul className="rwp-skills-list">
              <li>
                <strong>Freelance Web Developer:</strong> Built and deployed responsive websites
                and web apps for clients; gathered requirements and delivered feature changes and
                fixes.
              </li>
              <li>
                <strong>Trek Lead, Sahyadri Sanchara:</strong> Led trekking expeditions,
                coordinating participants, logistics, and safety.
              </li>
            </ul>
          </section>
        </article>
      </main>
    </div>
  );
}
