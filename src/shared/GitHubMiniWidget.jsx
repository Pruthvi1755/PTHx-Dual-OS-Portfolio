import React, { useEffect, useMemo, useState } from "react";
import personalPhotoImg from "../macos/assets/personal_1.jpg";
import { fetchGitHubRepos, GITHUB_USERNAME } from "../services/github";
import { PROFILE } from "./portfolioData";

const PROFILE_CACHE_KEY = `pthx_gh_profile_${GITHUB_USERNAME}_v1`;
const CONTRIB_CACHE_KEY = `pthx_gh_contrib_${GITHUB_USERNAME}_v1`;
const CACHE_TTL_MS = 30 * 60 * 1000;
const WEEKS_TO_SHOW = 19;

const LANGUAGE_COLORS = {
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SQL: "#e38c00",
  Shell: "#89e051",
};

const PINNED_REPO_ORDER = [
  "Centio.ai---Expense-Tracker",
  "Meal_Loop",
  "Automated-AI-Data-Analyst",
  "pruthvi-portfolio",
  "phishing_detector",
];

// Fallback 7x19 contribution matrix matching the Aug–Dec activity snapshot (levels 0..4)
const FALLBACK_CONTRIB_COLUMNS = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 2, 4, 1, 0, 1, 0],
  [0, 0, 0, 1, 0, 0, 0],
  [0, 0, 0, 3, 0, 3, 3],
  [1, 4, 3, 2, 1, 0, 0],
  [4, 3, 2, 4, 2, 1, 0],
];

const FALLBACK_MONTH_LABELS = [
  { col: 0, label: "Aug" },
  { col: 4, label: "Sep" },
  { col: 8, label: "Oct" },
  { col: 12, label: "Nov" },
  { col: 16, label: "Dec" },
];

const FALLBACK_PROFILE = {
  login: PROFILE.githubUsername,
  name: PROFILE.name,
  avatar_url: `https://github.com/${GITHUB_USERNAME}.png?size=160`,
  public_repos: 18,
  followers: 2,
  following: 5,
  html_url: PROFILE.githubUrl,
};

function readTimedCache(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.timestamp !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeTimedCache(key, data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      key,
      JSON.stringify({ timestamp: Date.now(), data }),
    );
  } catch {
    // ignore storage quota errors
  }
}

function buildContributionGrid(contributions) {
  if (!Array.isArray(contributions) || contributions.length === 0) {
    return null;
  }

  const sorted = [...contributions]
    .filter((entry) => entry && typeof entry.date === "string")
    .sort((a, b) => a.date.localeCompare(b.date));

  if (sorted.length < 7) return null;

  // Slice to the most recent ~19 weeks aligned on Sunday boundaries
  const recent = sorted.slice(-(WEEKS_TO_SHOW * 7));
  const firstDate = new Date(`${recent[0].date}T00:00:00Z`);
  const leadEmptyDays = Number.isNaN(firstDate.getTime())
    ? 0
    : firstDate.getUTCDay();

  const padded = [
    ...Array.from({ length: leadEmptyDays }, () => null),
    ...recent,
  ];

  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) {
    const chunk = padded.slice(i, i + 7);
    while (chunk.length < 7) chunk.push(null);
    weeks.push(chunk);
  }

  const slicedWeeks = weeks.slice(-WEEKS_TO_SHOW);
  const monthLabels = [];
  let lastMonth = -1;
  let lastLabelCol = -4;

  slicedWeeks.forEach((week, colIndex) => {
    const firstValidDay = week.find((d) => d && d.date);
    if (!firstValidDay) return;
    const dt = new Date(`${firstValidDay.date}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) return;
    const month = dt.getUTCMonth();
    if (month !== lastMonth && colIndex - lastLabelCol >= 3) {
      monthLabels.push({
        col: colIndex,
        label: dt.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      });
      lastMonth = month;
      lastLabelCol = colIndex;
    }
  });

  return {
    weeks: slicedWeeks.map((week) =>
      week.map((day) => ({
        date: day?.date || "",
        count: typeof day?.count === "number" ? day.count : 0,
        level:
          typeof day?.level === "number"
            ? Math.max(0, Math.min(4, day.level))
            : 0,
      })),
    ),
    monthLabels: monthLabels.length > 0 ? monthLabels : FALLBACK_MONTH_LABELS,
  };
}

function buildFallbackGrid() {
  return {
    weeks: FALLBACK_CONTRIB_COLUMNS.map((col) =>
      col.map((level) => ({
        date: "",
        count: level * 2,
        level,
      })),
    ),
    monthLabels: FALLBACK_MONTH_LABELS,
  };
}

async function fetchGitHubUserProfile() {
  const cached = readTimedCache(PROFILE_CACHE_KEY);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS && cached.data) {
    return cached.data;
  }

  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) throw new Error(`GitHub user status ${res.status}`);
    const data = await res.json();
    const normalized = {
      login: data.login || FALLBACK_PROFILE.login,
      name: data.name || FALLBACK_PROFILE.name,
      avatar_url: data.avatar_url || FALLBACK_PROFILE.avatar_url,
      public_repos:
        typeof data.public_repos === "number"
          ? data.public_repos
          : FALLBACK_PROFILE.public_repos,
      followers:
        typeof data.followers === "number"
          ? data.followers
          : FALLBACK_PROFILE.followers,
      following:
        typeof data.following === "number"
          ? data.following
          : FALLBACK_PROFILE.following,
      html_url: data.html_url || FALLBACK_PROFILE.html_url,
    };
    writeTimedCache(PROFILE_CACHE_KEY, normalized);
    return normalized;
  } catch {
    return cached?.data || FALLBACK_PROFILE;
  }
}

async function fetchGitHubContributions() {
  const cached = readTimedCache(CONTRIB_CACHE_KEY);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS && cached.data) {
    return cached.data;
  }

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`,
    );
    if (!res.ok) throw new Error(`Contributions status ${res.status}`);
    const payload = await res.json();
    const grid = buildContributionGrid(payload?.contributions);
    if (!grid) throw new Error("Empty contribution grid");
    writeTimedCache(CONTRIB_CACHE_KEY, grid);
    return grid;
  } catch {
    return cached?.data || buildFallbackGrid();
  }
}

function selectMiniRepos(repos) {
  if (!Array.isArray(repos) || repos.length === 0) return [];
  const rankMap = new Map(
    PINNED_REPO_ORDER.map((name, idx) => [name.toLowerCase(), idx]),
  );

  return [...repos]
    .sort((a, b) => {
      const aRank = rankMap.get(String(a.name || "").toLowerCase());
      const bRank = rankMap.get(String(b.name || "").toLowerCase());
      if (aRank !== undefined && bRank !== undefined) return aRank - bRank;
      if (aRank !== undefined) return -1;
      if (bRank !== undefined) return 1;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    })
    .slice(0, 3);
}

/**
 * Compact GitHub mini-widget displayed inside the tilted dark frame on the portfolio desk.
 */
export function GitHubMiniWidget() {
  const [profile, setProfile] = useState(FALLBACK_PROFILE);
  const [avatarSrc, setAvatarSrc] = useState(FALLBACK_PROFILE.avatar_url);
  const [contribGrid, setContribGrid] = useState(buildFallbackGrid);
  const [repos, setRepos] = useState([]);

  useEffect(() => {
    let active = true;

    fetchGitHubUserProfile().then((nextProfile) => {
      if (!active) return;
      setProfile(nextProfile);
      if (nextProfile.avatar_url) {
        setAvatarSrc(nextProfile.avatar_url);
      }
    });

    fetchGitHubContributions().then((nextGrid) => {
      if (!active || !nextGrid) return;
      setContribGrid(nextGrid);
    });

    fetchGitHubRepos().then((result) => {
      if (!active) return;
      setRepos(selectMiniRepos(result.repos));
    });

    return () => {
      active = false;
    };
  }, []);

  const displayedWeeks = useMemo(
    () => contribGrid.weeks.slice(-WEEKS_TO_SHOW),
    [contribGrid],
  );

  return (
    <div className="pv2-phone" aria-label="GitHub Mini Widget">
      <div className="pv2-phone-screen">
        <div className="pv2-phone-notch" aria-hidden="true" />

        {/* GitHub PFP & Identity */}
        <div className="pv2-gh-header">
          <img
            src={avatarSrc}
            alt={`${profile.name} GitHub avatar`}
            className="pv2-gh-avatar"
            onError={() => {
              if (avatarSrc !== personalPhotoImg) {
                setAvatarSrc(personalPhotoImg);
              }
            }}
          />
          <div className="pv2-gh-identity">
            <div className="pv2-gh-name-row">
              <span className="pv2-gh-name">{profile.name}</span>
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="#8b949e"
                aria-hidden="true"
              >
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.16c-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.07.78 2.15v3.19c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
            </div>
            <div className="pv2-gh-handle">
              @{profile.login} · {profile.public_repos} repos
            </div>
          </div>
        </div>

        {/* Image 2 Contribution Heatmap Box */}
        <div className="pv2-gh-contrib-box" aria-label="GitHub contribution activity">
          <div className="pv2-gh-months">
            {Array.from({ length: displayedWeeks.length }, (_, col) => {
              const found = contribGrid.monthLabels.find((m) => m.col === col);
              return (
                <span key={col} className="pv2-gh-month-cell">
                  {found ? found.label : ""}
                </span>
              );
            })}
          </div>

          <div
            className="pv2-gh-heatmap"
            style={{
              gridTemplateColumns: `repeat(${displayedWeeks.length}, minmax(0, 1fr))`,
            }}
          >
            {displayedWeeks.map((week, colIdx) => (
              <div key={colIdx} className="pv2-gh-week-col">
                {week.map((day, rowIdx) => (
                  <span
                    key={`${colIdx}-${rowIdx}`}
                    className={`pv2-gh-cell level-${day.level}`}
                    title={
                      day.date
                        ? `${day.date}: ${day.count} contribution${day.count === 1 ? "" : "s"}`
                        : "GitHub contribution activity"
                    }
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="pv2-gh-legend">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <span key={lvl} className={`pv2-gh-cell level-${lvl}`} />
            ))}
            <span>More</span>
          </div>
        </div>

        {/* Pinned / Recent Repositories */}
        <div className="pv2-gh-repos-header">
          <span>PINNED REPOS</span>
          <span>{profile.followers} followers</span>
        </div>

        <div className="pv2-gh-repos">
          {repos.map((repo) => {
            const langColor = LANGUAGE_COLORS[repo.language] || "#8b949e";
            return (
              <a
                key={repo.id || repo.name}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="pv2-gh-repo-card"
                title={repo.description || repo.name}
              >
                <div className="pv2-gh-repo-top">
                  <span className="pv2-gh-repo-name">
                    <svg
                      viewBox="0 0 16 16"
                      width="11"
                      height="11"
                      fill="#8b949e"
                      aria-hidden="true"
                      style={{ flexShrink: 0 }}
                    >
                      <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z" />
                    </svg>
                    <span>{repo.name}</span>
                  </span>
                  <span className="pv2-gh-repo-vis">Public</span>
                </div>
                <div className="pv2-gh-repo-meta">
                  <span className="pv2-gh-repo-lang">
                    <span
                      className="pv2-gh-lang-dot"
                      style={{ backgroundColor: langColor }}
                    />
                    {repo.language || "Code"}
                  </span>
                  {repo.stargazers_count > 0 ? (
                    <span>★ {repo.stargazers_count}</span>
                  ) : (
                    <span>Open ↗</span>
                  )}
                </div>
              </a>
            );
          })}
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
  );
}
