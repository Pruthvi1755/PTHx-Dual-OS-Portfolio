import finderDark from '@macos/assets/finder_dark.png'
import finderLight from '@macos/assets/finder_light.png'
import safariDark from '@macos/assets/safari_dark.png'
import safariLight from '@macos/assets/safari_light.png'
import photosDark from '@macos/assets/photos_dark.png'
import photosLight from '@macos/assets/photos_light.png'
import contactDark from '@macos/assets/contact_dark.png'
import contactLight from '@macos/assets/contact_light.png'
import terminalDark from '@macos/assets/terminal_dark.png'
import terminalLight from '@macos/assets/terminal_light.png'

function encodeSvg(svg: string) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

export const LAUNCHPAD_SVG_ICON = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="lpBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f3f4f6"/>
      <stop offset="100%" stop-color="#d1d5db"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="112" height="112" rx="26" fill="url(#lpBg)" stroke="rgba(0,0,0,0.14)" stroke-width="2"/>
  <rect x="20" y="20" width="22" height="22" rx="5" fill="#fb7185"/>
  <rect x="49" y="20" width="22" height="22" rx="5" fill="#fbbf24"/>
  <rect x="78" y="20" width="22" height="22" rx="5" fill="#34d399"/>
  <rect x="20" y="49" width="22" height="22" rx="5" fill="#38bdf8"/>
  <rect x="49" y="49" width="22" height="22" rx="5" fill="#818cf8"/>
  <rect x="78" y="49" width="22" height="22" rx="5" fill="#f472b6"/>
  <rect x="20" y="78" width="22" height="22" rx="5" fill="#2dd4bf"/>
  <rect x="49" y="78" width="22" height="22" rx="5" fill="#fb923c"/>
  <rect x="78" y="78" width="22" height="22" rx="5" fill="#60a5fa"/>
</svg>
`)

export const NOTES_SVG_ICON = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="notesTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#eab308"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="112" height="112" rx="26" fill="#ffffff" stroke="rgba(0,0,0,0.12)" stroke-width="2"/>
  <path d="M4 30 C4 14 14 4 30 4 H90 C106 4 116 14 116 30 V38 H4 Z" fill="url(#notesTop)"/>
  <line x1="12" y1="42" x2="108" y2="42" stroke="#d1d5db" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="16" y1="58" x2="104" y2="58" stroke="#e5e7eb" stroke-width="2.5"/>
  <line x1="16" y1="74" x2="104" y2="74" stroke="#e5e7eb" stroke-width="2.5"/>
  <line x1="16" y1="90" x2="88" y2="90" stroke="#e5e7eb" stroke-width="2.5"/>
</svg>
`)

export const SPOTIFY_SVG_ICON = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="spBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="100%" stop-color="#15803d"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="112" height="112" rx="26" fill="url(#spBg)"/>
  <circle cx="60" cy="60" r="38" fill="#18181b" opacity="0.2"/>
  <path d="M32 47 C52 40 74 42 90 51" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
  <path d="M37 63 C54 57 72 59 85 67" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
  <path d="M42 78 C55 74 69 75 79 81" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
</svg>
`)

export const INSTAGRAM_SVG_ICON = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="igBg" cx="28%" cy="105%" r="135%">
      <stop offset="0%" stop-color="#fdf497"/>
      <stop offset="18%" stop-color="#fd5949"/>
      <stop offset="52%" stop-color="#d6249f"/>
      <stop offset="92%" stop-color="#285aeb"/>
    </radialGradient>
  </defs>
  <rect x="4" y="4" width="112" height="112" rx="26" fill="url(#igBg)"/>
  <rect x="24" y="24" width="72" height="72" rx="20" fill="none" stroke="#ffffff" stroke-width="7"/>
  <circle cx="60" cy="60" r="18" fill="none" stroke="#ffffff" stroke-width="7"/>
  <circle cx="81" cy="39" r="5" fill="#ffffff"/>
</svg>
`)

export const GITHUB_SVG_ICON = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="ghBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2b3137"/>
      <stop offset="100%" stop-color="#111418"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="112" height="112" rx="26" fill="url(#ghBg)" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>
  <path fill="#ffffff" transform="translate(20 20) scale(3.33)" d="M12 1.27a11 11 0 00-3.48 21.46c.55.09.73-.24.73-.53v-1.85c-3.03.66-3.67-1.45-3.67-1.45-.5-1.26-1.21-1.6-1.21-1.6-.98-.67.08-.66.08-.66 1.09.08 1.66 1.12 1.66 1.12.97 1.66 2.54 1.18 3.16.9.1-.7.38-1.18.69-1.45-2.42-.28-4.96-1.21-4.96-5.38 0-1.19.42-2.16 1.12-2.92-.11-.28-.49-1.39.11-2.9 0 0 .92-.29 3 .11a10.4 10.4 0 015.46 0c2.08-.4 3-.11 3-.11.6 1.51.22 2.62.11 2.9.7.76 1.12 1.73 1.12 2.92 0 4.18-2.54 5.1-4.97 5.37.39.34.74 1.01.74 2.04v3.02c0 .29.19.63.74.52A11 11 0 0012 1.27z"/>
</svg>
`)

export const LINKEDIN_SVG_ICON = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="liBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0e76a8"/>
      <stop offset="100%" stop-color="#074f7d"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="112" height="112" rx="26" fill="url(#liBg)"/>
  <circle cx="36" cy="36" r="8.5" fill="#ffffff"/>
  <rect x="29" y="50" width="14" height="42" rx="3" fill="#ffffff"/>
  <path fill="#ffffff" d="M55 50 h13 v6.2 c2.4-4 7-7.2 13.6-7.2 11.4 0 16.4 7.4 16.4 18.6 V92 H84 V70.2 c0-5.8-2.2-9.6-7.6-9.6-4.4 0-7.4 3-8.4 6-.4 1-.4 2.4-.4 3.8V92H55V50z"/>
</svg>
`)

export const RESUME_SVG_ICON = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect x="4" y="4" width="112" height="112" rx="26" fill="#f8fafc" stroke="rgba(0,0,0,0.12)" stroke-width="2"/>
  <rect x="26" y="22" width="68" height="22" rx="5" fill="#ef4444"/>
  <text x="60" y="37" fill="#ffffff" font-family="-apple-system, sans-serif" font-size="13" font-weight="800" text-anchor="middle">PDF</text>
  <line x1="28" y1="58" x2="92" y2="58" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
  <line x1="28" y1="73" x2="86" y2="73" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
  <line x1="28" y1="88" x2="72" y2="88" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
</svg>
`)

export const MAC_APP_ICONS = {
  safariDark,
  safariLight,
  finderDark,
  finderLight,
  photosDark,
  photosLight,
  contactDark,
  contactLight,
  terminalDark,
  terminalLight,
  launchpad: LAUNCHPAD_SVG_ICON,
  notes: NOTES_SVG_ICON,
  spotify: SPOTIFY_SVG_ICON,
  instagram: INSTAGRAM_SVG_ICON,
  github: GITHUB_SVG_ICON,
  linkedin: LINKEDIN_SVG_ICON,
  resume: RESUME_SVG_ICON,
  win95: '/icons/95icon.png',
}
