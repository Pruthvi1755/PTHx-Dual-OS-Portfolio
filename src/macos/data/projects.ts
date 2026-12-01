import {
  AI_ANALYST_SCREENSHOTS,
  GALLERY_IMAGES,
  SHARED_PROJECTS,
} from '../../shared/portfolioData'
import { SKILL_GROUPS } from './profile'

export interface Project {
  id: string
  repoName: string
  name: string
  shortLabel: string
  tagline: string
  description: string
  problemSolved: string
  features: string[]
  tech: string[]
  githubUrl: string
  liveUrl?: string
  image?: string
  screenshots?: { name: string; url: string }[]
  category: 'Backend & Full Stack' | 'AI & Security' | 'Data Analytics'
  featured: boolean
  desktopIcon?: boolean
}

export const aiAnalystScreenshots = AI_ANALYST_SCREENSHOTS

export const projects: Project[] = SHARED_PROJECTS.map(p => ({
  id: p.macId,
  repoName: p.repoName,
  name: p.name,
  shortLabel: p.shortLabel,
  tagline: p.tagline,
  description: p.description,
  problemSolved: p.problemSolved,
  features: p.features,
  tech: p.tech,
  githubUrl: p.githubUrl,
  liveUrl: p.liveUrl || undefined,
  image: p.image,
  screenshots: p.screenshots?.map(s => ({ name: s.name, url: s.url })),
  category: p.category as Project['category'],
  featured: p.featured,
  desktopIcon: p.desktopIcon,
}))

export const featuredProjects = projects.filter(p => p.featured)
export const additionalCuratedProjects = projects.filter(p => !p.featured)

export const techStack = SKILL_GROUPS.map(group => ({
  category: group.category,
  techs: group.items.join(', '),
}))

export const galleryImages = GALLERY_IMAGES
