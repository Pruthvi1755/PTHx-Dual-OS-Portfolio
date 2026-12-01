import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MoreHorizontal, Search, X } from 'lucide-react'
import { useThemeStore } from '../store/useThemeStore'
import { useWindowStore } from '../store/useWindowStore'
import { useSystemActionsStore } from '../store/useSystemActionsStore'
import { MAC_APP_ICONS } from './AppIcons'
import { playMacSound } from '../../pruthvios/soundEffects'

type AppCategory = 'all' | 'portfolio' | 'social' | 'productivity' | 'entertainment'

const CATEGORIES: { id: AppCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'social', label: 'Social' },
  { id: 'productivity', label: 'Productivity & Utilities' },
  { id: 'entertainment', label: 'Entertainment' },
]

interface LaunchpadItem {
  id: string
  name: string
  subtitle: string
  category: Exclude<AppCategory, 'all'>
  darkIcon: string
  lightIcon: string
  onLaunch: () => void
}

function ApplicationsGlyph({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 4 5.5 17.5" />
      <path d="m12 4 6.5 13.5" />
      <path d="M4.5 14.5h15" />
    </svg>
  )
}

export function Launchpad() {
  const launchpadOpen = useWindowStore(s => s.launchpadOpen)
  const setLaunchpadOpen = useWindowStore(s => s.setLaunchpadOpen)
  const openWindow = useWindowStore(s => s.openWindow)
  const openResume = useWindowStore(s => s.openResume)
  const requestSwitchToWin95 = useSystemActionsStore(s => s.requestSwitchToWin95)
  const isDark = useThemeStore(s => s.resolvedTheme) === 'dark'

  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<AppCategory>('all')
  const [searchOpen, setSearchOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (launchpadOpen) {
      setQuery('')
      setActiveCategory('all')
      setSearchOpen(false)
    }
  }, [launchpadOpen])

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [searchOpen])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && launchpadOpen) {
        setLaunchpadOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [launchpadOpen, setLaunchpadOpen])

  const apps = useMemo<LaunchpadItem[]>(() => {
    const launch = (fn: () => void) => () => {
      playMacSound('appClick')
      setLaunchpadOpen(false)
      fn()
    }

    return [
      {
        id: 'safari',
        name: 'Safari',
        subtitle: 'Portfolio Home',
        category: 'portfolio',
        darkIcon: MAC_APP_ICONS.safariDark,
        lightIcon: MAC_APP_ICONS.safariLight,
        onLaunch: launch(() => openWindow('safari')),
      },
      {
        id: 'finder',
        name: 'Finder',
        subtitle: 'Projects & Files',
        category: 'portfolio',
        darkIcon: MAC_APP_ICONS.finderDark,
        lightIcon: MAC_APP_ICONS.finderLight,
        onLaunch: launch(() => openWindow('finder')),
      },
      {
        id: 'gallery',
        name: 'Photos',
        subtitle: 'Gallery',
        category: 'portfolio',
        darkIcon: MAC_APP_ICONS.photosDark,
        lightIcon: MAC_APP_ICONS.photosLight,
        onLaunch: launch(() => openWindow('gallery')),
      },
      {
        id: 'resume',
        name: 'Resume',
        subtitle: 'SDE & Analyst PDFs',
        category: 'portfolio',
        darkIcon: MAC_APP_ICONS.resume,
        lightIcon: MAC_APP_ICONS.resume,
        onLaunch: launch(() => openResume('sde')),
      },
      {
        id: 'notes',
        name: 'Notes',
        subtitle: 'Guestbook Notes',
        category: 'productivity',
        darkIcon: MAC_APP_ICONS.notes,
        lightIcon: MAC_APP_ICONS.notes,
        onLaunch: launch(() => openWindow('notes')),
      },
      {
        id: 'terminal',
        name: 'Terminal',
        subtitle: 'Developer CLI',
        category: 'productivity',
        darkIcon: MAC_APP_ICONS.terminalDark,
        lightIcon: MAC_APP_ICONS.terminalLight,
        onLaunch: launch(() => openWindow('terminal')),
      },
      {
        id: 'spotify',
        name: 'Spotify',
        subtitle: '25 Classic Hits',
        category: 'entertainment',
        darkIcon: MAC_APP_ICONS.spotify,
        lightIcon: MAC_APP_ICONS.spotify,
        onLaunch: launch(() => openWindow('spotify')),
      },
      {
        id: 'instagram',
        name: 'Instagram',
        subtitle: '@pruthvibe_',
        category: 'social',
        darkIcon: MAC_APP_ICONS.instagram,
        lightIcon: MAC_APP_ICONS.instagram,
        onLaunch: launch(() => openWindow('instagram')),
      },
      {
        id: 'github',
        name: 'GitHub',
        subtitle: 'Pruthvi1755',
        category: 'social',
        darkIcon: MAC_APP_ICONS.github,
        lightIcon: MAC_APP_ICONS.github,
        onLaunch: launch(() => openWindow('github')),
      },
      {
        id: 'linkedin',
        name: 'LinkedIn',
        subtitle: 'Profile Preview',
        category: 'social',
        darkIcon: MAC_APP_ICONS.linkedin,
        lightIcon: MAC_APP_ICONS.linkedin,
        onLaunch: launch(() => openWindow('linkedin')),
      },
      {
        id: 'contact',
        name: 'Contact',
        subtitle: 'Mail & Socials',
        category: 'social',
        darkIcon: MAC_APP_ICONS.contactDark,
        lightIcon: MAC_APP_ICONS.contactLight,
        onLaunch: launch(() => openWindow('contact')),
      },
      {
        id: 'win95',
        name: 'Windows 95',
        subtitle: 'Switch OS',
        category: 'entertainment',
        darkIcon: MAC_APP_ICONS.win95,
        lightIcon: MAC_APP_ICONS.win95,
        onLaunch: launch(() => requestSwitchToWin95()),
      },
    ]
  }, [openWindow, openResume, requestSwitchToWin95, setLaunchpadOpen])

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase()
    return apps.filter(app => {
      const categoryOk = activeCategory === 'all' || app.category === activeCategory
      if (!categoryOk) return false
      if (!q) return true
      return app.name.toLowerCase().includes(q) || app.subtitle.toLowerCase().includes(q)
    })
  }, [apps, activeCategory, query])

  return (
    <AnimatePresence>
      {launchpadOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setLaunchpadOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Applications Launchpad"
          className={`fixed inset-0 z-[9997] flex items-center justify-center pt-10 pb-24 px-4 sm:px-6 ${
            isDark
              ? 'bg-black/45 backdrop-blur-[8px]'
              : 'bg-slate-900/20 backdrop-blur-[6px]'
          }`}
        >
          {/* Floating macOS Applications Box — clicking backdrop outside closes it */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
            style={{
              background: isDark
                ? 'linear-gradient(155deg, rgba(44,48,58,0.88) 0%, rgba(28,31,39,0.88) 55%, rgba(20,22,29,0.90) 100%)'
                : 'linear-gradient(155deg, rgba(255,255,255,0.88) 0%, rgba(235,245,255,0.82) 55%, rgba(219,236,254,0.78) 100%)',
            }}
            className={`w-full max-w-[680px] max-h-[calc(100vh-145px)] rounded-[28px] overflow-hidden flex flex-col backdrop-blur-3xl ${
              isDark
                ? 'border border-white/15 text-white shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.14)]'
                : 'border border-white/85 text-slate-800 shadow-[0_28px_70px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]'
            }`}
          >
            {/* Header Row: App icon + "Applications" + Search & More/Close */}
            <div className="flex items-center justify-between gap-3 px-6 pt-5 pb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <ApplicationsGlyph
                  className={`w-6 h-6 flex-shrink-0 ${
                    isDark ? 'text-white/85' : 'text-slate-700'
                  }`}
                />
                <h2
                  className={`text-[20px] sm:text-[22px] font-medium tracking-tight truncate ${
                    isDark ? 'text-white/95' : 'text-slate-800'
                  }`}
                >
                  Applications
                </h2>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {searchOpen ? (
                  <div
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs transition-all w-40 sm:w-48 ${
                      isDark
                        ? 'bg-white/10 border-white/15 text-white'
                        : 'bg-white/75 border-black/10 text-slate-800 shadow-sm'
                    }`}
                  >
                    <Search
                      size={13}
                      className={isDark ? 'text-white/60 flex-shrink-0' : 'text-slate-500 flex-shrink-0'}
                    />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      placeholder="Filter apps..."
                      aria-label="Filter Applications"
                      className={`bg-transparent outline-none flex-1 min-w-0 text-xs ${
                        isDark
                          ? 'text-white placeholder-white/50'
                          : 'text-slate-800 placeholder-slate-400'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('')
                        setSearchOpen(false)
                      }}
                      aria-label="Close filter"
                      className={isDark ? 'text-white/60 hover:text-white' : 'text-slate-400 hover:text-slate-700'}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    aria-label="Search Applications"
                    title="Search Applications"
                    className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                      isDark
                        ? 'border-white/20 text-white/75 hover:bg-white/10 hover:text-white'
                        : 'border-slate-400/45 text-slate-600 hover:bg-white/70 hover:text-slate-900'
                    }`}
                  >
                    <Search size={13} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setLaunchpadOpen(false)}
                  aria-label="Close Applications"
                  title="Close (Esc or click outside)"
                  className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                    isDark
                      ? 'border-white/20 text-white/75 hover:bg-white/10 hover:text-white'
                      : 'border-slate-400/45 text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  <MoreHorizontal size={14} />
                </button>
              </div>
            </div>

            {/* Category Pills Row */}
            <div className="px-6 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {CATEGORIES.map(cat => {
                const active = activeCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1 rounded-full text-xs whitespace-nowrap transition-all border ${
                      active
                        ? isDark
                          ? 'bg-white/22 text-white border-white/25 font-semibold shadow-sm'
                          : 'bg-white/95 text-slate-900 border-black/[0.06] font-semibold shadow-sm'
                        : isDark
                          ? 'bg-white/[0.07] hover:bg-white/[0.14] text-white/70 border-white/10'
                          : 'bg-white/45 hover:bg-white/75 text-slate-600 border-white/60'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>

            {/* Applications Icon Grid */}
            <div className="px-6 pt-2 pb-6 flex-1 overflow-y-auto no-scrollbar">
              {filteredApps.length === 0 ? (
                <div
                  className={`text-center py-14 text-sm ${
                    isDark ? 'text-white/60' : 'text-slate-500'
                  }`}
                >
                  No applications matching "{query}"
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-y-5 gap-x-3 sm:gap-x-5 justify-items-center">
                  {filteredApps.map(app => (
                    <motion.button
                      key={app.id}
                      type="button"
                      onClick={app.onLaunch}
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                      className="flex flex-col items-center gap-1.5 group w-full max-w-[96px] focus:outline-none"
                    >
                      <img
                        src={isDark ? app.darkIcon : app.lightIcon}
                        alt={app.name}
                        draggable={false}
                        className={`w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-[14px] object-contain transition-shadow duration-150 ${
                          isDark
                            ? 'shadow-[0_10px_18px_rgba(0,0,0,0.45)] group-hover:shadow-[0_14px_24px_rgba(0,0,0,0.6)]'
                            : 'shadow-[0_8px_16px_rgba(15,23,42,0.18)] group-hover:shadow-[0_12px_22px_rgba(15,23,42,0.26)]'
                        }`}
                      />
                      <span
                        className={`text-[11.5px] sm:text-[12px] font-medium text-center leading-tight line-clamp-1 ${
                          isDark ? 'text-white/95' : 'text-slate-800'
                        }`}
                      >
                        {app.name}
                      </span>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
