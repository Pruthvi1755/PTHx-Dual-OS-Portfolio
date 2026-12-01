import { SHARED_PROJECTS } from "../shared/portfolioData";

export const PROJECTS = SHARED_PROJECTS.filter((project) => !project.macOnly).map(
  (project) => ({
    id: project.winId,
    iconName: project.iconName,
    repoName: project.repoName,
    name: project.name,
    category: project.winCategory || project.category,
    tagline: project.tagline,
    description: project.description,
    problemSolved: project.problemSolved,
    features: project.features,
    tech: project.tech,
    githubUrl: project.githubUrl,
    liveUrl: project.liveUrl || "",
    screenshots: project.screenshots || [],
    featured: project.featured,
  }),
);

export const PROJECT_MAP = Object.fromEntries(
  PROJECTS.map((project) => [project.id.toLowerCase(), project]),
);

export function findProjectByName(name = "") {
  const normalized = String(name).toLowerCase().replace(/[^a-z0-9]/g, "");
  return PROJECTS.find((p) => {
    const idNorm = p.id.toLowerCase().replace(/[^a-z0-9]/g, "");
    const iconNorm = p.iconName.toLowerCase().replace(/[^a-z0-9]/g, "");
    const repoNorm = p.repoName.toLowerCase().replace(/[^a-z0-9]/g, "");
    return idNorm === normalized || iconNorm === normalized || repoNorm === normalized;
  });
}
