import React, { useRef } from "react";
import { TactilePortfolioView } from "./TactilePortfolioView";
import { PROFILE } from "./portfolioData";
import { trackResumeDownload, useVisitorCounter } from "./visitorTracker";
import "./MobilePortfolioWebsite.css";

/**
 * Normal scrollable portfolio website rendered directly on mobile phones
 * without macOS or Windows 95 desktop chrome.
 */
export function MobilePortfolioWebsite({ onOpenResume } = {}) {
  useVisitorCounter();

  const overviewRef = useRef(null);
  const skillsRef = useRef(null);
  const featuredRef = useRef(null);
  const contactRef = useRef(null);

  const scrollToSection = (ref) => {
    ref?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleOpenResume = () => {
    trackResumeDownload();
    if (typeof onOpenResume === "function") {
      onOpenResume();
      return;
    }
    window.history.pushState({}, "", "/resume");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return (
    <div className="mobile-site-shell">
      <header className="mobile-site-nav" aria-label="Portfolio navigation">
        <button
          type="button"
          className="mobile-site-brand"
          onClick={() => scrollToSection(overviewRef)}
        >
          <span className="mobile-site-brand-name">{PROFILE.name}</span>
          <span className="mobile-site-brand-role">SDE · Python &amp; Full-Stack</span>
        </button>

        <nav className="mobile-site-links">
          <button
            type="button"
            className="mobile-site-link"
            onClick={() => scrollToSection(skillsRef)}
          >
            GitHub
          </button>
          <button
            type="button"
            className="mobile-site-link"
            onClick={() => scrollToSection(featuredRef)}
          >
            Projects
          </button>
          <button
            type="button"
            className="mobile-site-link"
            onClick={() => scrollToSection(contactRef)}
          >
            Contact
          </button>
          <button
            type="button"
            className="mobile-site-resume-btn"
            onClick={handleOpenResume}
          >
            Resume ↗
          </button>
        </nav>
      </header>

      <main className="mobile-site-main">
        <TactilePortfolioView
          onOpenResume={handleOpenResume}
          sectionRefs={{
            overview: overviewRef,
            skills: skillsRef,
            featured: featuredRef,
            contact: contactRef,
          }}
        />
      </main>
    </div>
  );
}
