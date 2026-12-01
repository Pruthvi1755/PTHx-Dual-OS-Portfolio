import { useEffect, useState } from 'react'
import { ExternalLink, Globe, Lock } from 'lucide-react'
import githubProfileImg from '../../../assets/pruthvi/github_profile.jpg'
import linkedinProfileImg from '../../../assets/pruthvi/linkedin_profile.jpg'
import instagramProfileImg from '../../../assets/pruthvi/instagram_profile.jpg'
import { PROFILE } from '../../data/profile'
import { useThemeStore } from '../../store/useThemeStore'

export type SocialPlatform = 'github' | 'linkedin' | 'instagram'

const PLATFORM_CONFIG: Record<
  SocialPlatform,
  {
    name: string
    handle: string
    subtitle: string
    url: string
    publicImage: string
    bundledImage: string
    bg: string
    accentText: string
  }
> = {
  github: {
    name: 'GitHub',
    handle: `@${PROFILE.githubUsername}`,
    subtitle: 'Backend systems, FastAPI APIs, AI/ML tools & full-stack apps',
    url: PROFILE.githubUrl,
    publicImage: '/socials/github_profile.jpg',
    bundledImage: githubProfileImg,
    bg: '#0d1117',
    accentText: 'text-white',
  },
  linkedin: {
    name: 'LinkedIn',
    handle: PROFILE.name,
    subtitle: `${PROFILE.title} · ${PROFILE.location}`,
    url: PROFILE.linkedinUrl,
    publicImage: '/socials/linkedin_profile.jpg',
    bundledImage: linkedinProfileImg,
    bg: '#f4f2ee',
    accentText: 'text-slate-900',
  },
  instagram: {
    name: 'Instagram',
    handle: `@${PROFILE.instagramHandle}`,
    subtitle: 'Photography, bike rides, football & behind-the-scenes tech',
    url: PROFILE.instagramUrl,
    publicImage: '/socials/instagram_profile.jpg',
    bundledImage: instagramProfileImg,
    bg: '#000000',
    accentText: 'text-white',
  },
}

export function SocialPreviewApp({ platform }: { platform: SocialPlatform }) {
  const isDark = useThemeStore(s => s.resolvedTheme) === 'dark'
  const [confirmOpen, setConfirmOpen] = useState(false)
  const info = PLATFORM_CONFIG[platform]
  const [imgStage, setImgStage] = useState<'public' | 'bundled' | 'fallback'>('public')

  useEffect(() => {
    setImgStage('public')
  }, [platform])

  const openExternal = () => {
    window.open(info.url, '_blank', 'noopener,noreferrer')
    setConfirmOpen(false)
  }

  return (
    <div
      className={`relative flex flex-col h-full ${
        isDark ? 'bg-[#1a1a1d] text-white' : 'bg-white text-slate-900'
      }`}
    >
      {/* Browser Address Bar */}
      <div
        className={`flex items-center justify-between gap-3 px-3.5 py-2 border-b ${
          isDark ? 'bg-[#252529] border-white/10' : 'bg-slate-100 border-black/10'
        }`}
        data-no-drag
      >
        <div
          className={`flex-1 flex items-center gap-2 px-3 py-1 rounded-lg text-xs truncate border ${
            isDark ? 'bg-black/30 border-white/10 text-white/80' : 'bg-white border-black/10 text-slate-700'
          }`}
        >
          <Lock size={11} className="text-emerald-500 flex-shrink-0" />
          <span className="truncate">{info.url}</span>
        </div>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[#007AFF] text-white hover:bg-[#0066d6] transition-colors flex-shrink-0"
        >
          <ExternalLink size={12} />
          Open {info.name}
        </button>
      </div>

      {/* Clickable Interactive Snapshot matching Win95 */}
      <div
        onClick={() => setConfirmOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') setConfirmOpen(true)
        }}
        title={`Click to open ${info.url}`}
        style={{ background: info.bg }}
        className="flex-1 overflow-y-auto cursor-pointer relative group"
        data-no-drag
      >
        {imgStage !== 'fallback' ? (
          <img
            src={imgStage === 'public' ? info.publicImage : info.bundledImage}
            alt={`${info.name} profile preview for ${info.handle}`}
            loading="eager"
            decoding="sync"
            onError={() => {
              setImgStage(prev => (prev === 'public' ? 'bundled' : 'fallback'))
            }}
            className="w-full h-auto block"
          />
        ) : (
          <div className={`min-h-full flex flex-col items-center justify-center p-8 text-center ${info.accentText}`}>
            <img
              src="/socials/contact_avatar.jpg"
              alt={PROFILE.name}
              className="w-20 h-20 rounded-full object-cover border border-white/20 shadow-xl mb-4"
            />
            <h2 className="text-lg font-semibold">{info.name}</h2>
            <p className="text-xs opacity-75 mt-0.5">{info.handle}</p>
            <p className="text-xs opacity-70 max-w-sm mt-3 leading-relaxed">{info.subtitle}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium bg-[#007AFF] text-white shadow">
              <ExternalLink size={12} />
              Open Live {info.name} Profile
            </span>
          </div>
        )}
        <div className="sticky bottom-3 left-0 right-0 flex justify-center pointer-events-none">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-black/75 text-white backdrop-blur-md border border-white/20 shadow-lg">
            Click preview to visit {info.name} ({info.handle}) ↗
          </span>
        </div>
      </div>

      {/* Native macOS External Navigation Dialog */}
      {confirmOpen && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setConfirmOpen(false)}
          data-no-drag
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={e => e.stopPropagation()}
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl backdrop-blur-2xl ${
              isDark
                ? 'border-white/15 bg-[#26262a]/95 text-white'
                : 'border-black/10 bg-white/95 text-slate-900'
            }`}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-11 h-11 rounded-full bg-[#007AFF]/15 text-[#007AFF] flex items-center justify-center mb-3">
                <Globe size={22} />
              </div>
              <h3 className="text-sm font-semibold">Open {info.name} in Browser?</h3>
              <p className={`mt-1.5 text-xs leading-relaxed ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                <strong>{info.url}</strong> is blocked from framing natively, so PTHx OS shows this
                interactive preview. Continue to open the live page?
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 w-full">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className={`py-1.5 px-3 rounded-lg text-xs font-medium border transition-colors ${
                    isDark
                      ? 'border-white/15 bg-white/10 hover:bg-white/15'
                      : 'border-black/10 bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={openExternal}
                  className="py-1.5 px-3 rounded-lg text-xs font-medium bg-[#007AFF] hover:bg-[#0066d6] text-white transition-colors"
                >
                  Open in Browser ↗
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
