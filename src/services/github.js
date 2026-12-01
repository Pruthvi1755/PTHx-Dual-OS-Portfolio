import { PROJECTS } from "../data/projects";

export const GITHUB_USERNAME = "Pruthvi1755";

export const EXCLUDED_GITHUB_REPOS = [
  "Python_learning",
  "Pruthvi1755",
  "cardeno",
  "AK-MARTIAL-ARTS-CLUB",
  "Game-machine",
  "Cozy-Music",
  "Offbeattrekkers.in",
  "Move-It",
];

const CACHE_KEY = `win95_github_cache_${GITHUB_USERNAME}_v1`;
const CACHE_TTL_MS = 30 * 60 * 1000;

const FALLBACK_REPOS = PROJECTS.map((p, index) => ({
  id: 9000 + index,
  name: p.repoName,
  description: p.tagline,
  language: p.tech[0] || "Python",
  stargazers_count: 0,
  updated_at: "2026-11-30T00:00:00Z",
  html_url: p.githubUrl,
  homepage: p.liveUrl || null,
  fork: false,
  archived: false,
}));

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.repos) || typeof parsed?.timestamp !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(repos) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), repos }),
    );
  } catch {
    // ignore storage quota errors
  }
}

export function filterGitHubRepos(repos) {
  const excluded = new Set(EXCLUDED_GITHUB_REPOS.map((n) => n.toLowerCase()));
  return (repos || [])
    .filter(
      (r) =>
        !r.fork &&
        !r.archived &&
        !excluded.has(String(r.name || "").toLowerCase()),
    )
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );
}

export async function fetchGitHubRepos(forceRefresh = false) {
  const cached = readCache();
  const isFresh = cached && Date.now() - cached.timestamp < CACHE_TTL_MS;

  if (!forceRefresh && isFresh) {
    return {
      repos: filterGitHubRepos(cached.repos),
      fromCache: true,
      rateLimited: false,
      error: null,
      lastFetched: cached.timestamp,
    };
  }

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
      { headers: { Accept: "application/vnd.github+json" } },
    );

    if (response.status === 403 || response.status === 429) {
      const reposToUse = cached ? cached.repos : FALLBACK_REPOS;
      return {
        repos: filterGitHubRepos(reposToUse),
        fromCache: true,
        rateLimited: true,
        error: "GitHub API rate limit reached. Showing cached/fallback repositories.",
        lastFetched: cached?.timestamp || Date.now(),
      };
    }

    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status}`);
    }

    const data = await response.json();
    writeCache(data);
    return {
      repos: filterGitHubRepos(data),
      fromCache: false,
      rateLimited: false,
      error: null,
      lastFetched: Date.now(),
    };
  } catch (err) {
    const reposToUse = cached ? cached.repos : FALLBACK_REPOS;
    return {
      repos: filterGitHubRepos(reposToUse),
      fromCache: true,
      rateLimited: false,
      error:
        err instanceof Error
          ? `Showing offline repository snapshot (${err.message}).`
          : "Showing offline repository snapshot.",
      lastFetched: cached?.timestamp || Date.now(),
    };
  }
}

export function formatRepoDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
