import {
  PROFILE as SHARED_PROFILE,
  SKILL_GROUPS as SHARED_SKILLS,
  EXPERIENCES as SHARED_EXPERIENCES,
  EDUCATION as SHARED_EDUCATION,
  ACHIEVEMENTS as SHARED_ACHIEVEMENTS,
} from '../../shared/portfolioData'

export interface SkillGroup {
  category: string
  items: string[]
}

export interface ExperienceItem {
  role: string
  organization: string
  period: string
  location: string
  highlights: string[]
}

export interface EducationItem {
  degree: string
  institution: string
  period: string
  detail?: string
}

export interface AchievementItem {
  title: string
  context: string
  detail: string
}

export const PROFILE = {
  ...SHARED_PROFILE,
  title: SHARED_PROFILE.title,
  instagramUrl: 'https://www.instagram.com/pruthvibe_/?hl=en',
}

export const SKILL_GROUPS: SkillGroup[] = SHARED_SKILLS.map(group => ({
  category: group.category,
  items: group.items,
}))

export const EXPERIENCES: ExperienceItem[] = SHARED_EXPERIENCES

export const EDUCATION: EducationItem[] = SHARED_EDUCATION

export const ACHIEVEMENTS: AchievementItem[] = SHARED_ACHIEVEMENTS
