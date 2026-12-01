import { useEffect, useState, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'
import './macos.css'
import { Loader } from './components/Loader'
import { MenuBar } from './components/MenuBar'
import { Desktop } from './components/Desktop'
import { Dock } from './components/Dock'
import { Window } from './components/Window'
import { Spotlight } from './components/Spotlight'
import { Launchpad } from './components/Launchpad'
import { NotificationBanner } from './components/NotificationBanner'
import { useWindowStore } from './store/useWindowStore'
import { useThemeStore } from './store/useThemeStore'
import { useSystemActionsStore } from './store/useSystemActionsStore'
import type { AppType } from './store/useWindowStore'

// Lazy load app components
const FinderApp = lazy(() => import('./apps/Finder/App').then(m => ({ default: m.FinderApp })))
const SafariApp = lazy(() => import('./apps/Safari/App').then(m => ({ default: m.SafariApp })))
const TerminalApp = lazy(() => import('./apps/Terminal/App').then(m => ({ default: m.TerminalApp })))
const ResumeApp = lazy(() => import('./apps/Resume/App').then(m => ({ default: m.ResumeApp })))
const GalleryApp = lazy(() => import('./apps/Gallery/App').then(m => ({ default: m.GalleryApp })))
const ContactApp = lazy(() => import('./apps/Contact/App').then(m => ({ default: m.ContactApp })))
const ImageViewerApp = lazy(() => import('./apps/ImageViewer/App').then(m => ({ default: m.ImageViewerApp })))
const NotesApp = lazy(() => import('./apps/Notes/App').then(m => ({ default: m.NotesApp })))
const SpotifyApp = lazy(() => import('./apps/Spotify/App').then(m => ({ default: m.SpotifyApp })))
const SocialPreviewApp = lazy(() => import('./apps/SocialPreview/App').then(m => ({ default: m.SocialPreviewApp })))

interface QuickAction {
  type: 'resume' | 'projects' | 'contact'
}

export interface MacOSAppProps {
  managedByPruthviOS?: boolean
  initialQuickAction?: QuickAction | null
  onClearQuickAction?: () => void
  onRequestSwitchToWin95?: () => void
  onRequestRestart?: () => void
  onRequestLogOut?: () => void
  onRequestShutdown?: () => void
}

function AppContent({ type }: { type: AppType }) {
  switch (type) {
    case 'finder': return <FinderApp />
    case 'safari': return <SafariApp />
    case 'terminal': return <TerminalApp />
    case 'resume': return <ResumeApp />
    case 'gallery': return <GalleryApp />
    case 'contact': return <ContactApp />
    case 'image': return <ImageViewerApp />
    case 'notes': return <NotesApp />
    case 'spotify': return <SpotifyApp />
    case 'instagram': return <SocialPreviewApp platform="instagram" />
    case 'github': return <SocialPreviewApp platform="github" />
    case 'linkedin': return <SocialPreviewApp platform="linkedin" />
    default: return null
  }
}

function AppLoadingFallback() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="w-6 h-6 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
    </div>
  )
}

export default function App({
  managedByPruthviOS = true,
  initialQuickAction = null,
  onClearQuickAction,
  onRequestSwitchToWin95,
  onRequestRestart,
  onRequestLogOut,
  onRequestShutdown,
}: MacOSAppProps = {}) {
  const [loaded, setLoaded] = useState(managedByPruthviOS)
  const [switchWin95ModalOpen, setSwitchWin95ModalOpen] = useState(false)
  const { windows, snapPreview, openWindow } = useWindowStore()
  const { mode, resolvedTheme, setResolvedTheme } = useThemeStore()
  const setHandlers = useSystemActionsStore(s => s.setHandlers)

  useEffect(() => {
    setHandlers({
      requestSwitchToWin95: () => setSwitchWin95ModalOpen(true),
      requestRestart: () => onRequestRestart?.(),
      requestLogOut: () => onRequestLogOut?.(),
      requestShutdown: () => onRequestShutdown?.(),
    })
  }, [setHandlers, onRequestRestart, onRequestLogOut, onRequestShutdown])

  useEffect(() => {
    if (!loaded || !initialQuickAction) return
    if (initialQuickAction.type === 'resume') {
      openWindow('resume')
    } else if (initialQuickAction.type === 'projects') {
      openWindow('finder')
    } else if (initialQuickAction.type === 'contact') {
      openWindow('contact')
    }
    onClearQuickAction?.()
  }, [loaded, initialQuickAction, openWindow, onClearQuickAction])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const syncTheme = () => setResolvedTheme(mode === 'system' ? (media.matches ? 'dark' : 'light') : mode)

    syncTheme()
    media.addEventListener('change', syncTheme)
    return () => media.removeEventListener('change', syncTheme)
  }, [mode, setResolvedTheme])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.dataset.theme = resolvedTheme
    return () => {
      root.classList.remove('dark')
      delete root.dataset.theme
    }
  }, [resolvedTheme])

  if (!loaded) {
    return (
      <div className="macos-os-root">
        <Loader onComplete={() => setLoaded(true)} />
      </div>
    )
  }

  const isDark = resolvedTheme === 'dark'

  return (
    <div
      className={`macos-os-root ${isDark ? 'dark' : ''}`}
      style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}
    >
      <Desktop />

      <MenuBar />

      {snapPreview && (
        <div
          className="fixed top-12 bottom-3 z-[9990] rounded-2xl border-2 border-white/35 bg-white/10 backdrop-blur-md pointer-events-none transition-all duration-150"
          style={{
            left: snapPreview === 'left' ? 8 : 'calc(50% + 4px)',
            width: 'calc(50% - 12px)',
          }}
        />
      )}

      <AnimatePresence>
        {windows.map(win => (
          <Window key={win.id} window={win}>
            <Suspense fallback={<AppLoadingFallback />}>
              <AppContent type={win.type} />
            </Suspense>
          </Window>
        ))}
      </AnimatePresence>

      {switchWin95ModalOpen && (
        <div
          className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/45 backdrop-blur-md"
          onPointerDown={() => setSwitchWin95ModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="switch-win95-macos-title"
            onPointerDown={e => e.stopPropagation()}
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl backdrop-blur-2xl ${
              isDark
                ? 'border-white/15 bg-[#26262a]/95 text-white'
                : 'border-black/10 bg-white/95 text-slate-900'
            }`}
          >
            <div className="flex flex-col items-center text-center">
              <img
                src="/icons/95icon.png"
                alt="Microsoft Windows 95"
                className="w-12 h-12 object-contain mb-3"
              />
              <h2 id="switch-win95-macos-title" className="text-[15px] font-semibold">
                Restart into Windows 95?
              </h2>
              <p
                className={`mt-1.5 text-[12.5px] leading-relaxed ${
                  isDark ? 'text-white/70' : 'text-slate-600'
                }`}
              >
                Your computer will restart and boot into Microsoft Windows 95.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5 w-full">
                <button
                  type="button"
                  onClick={() => setSwitchWin95ModalOpen(false)}
                  className={`py-1.5 px-3 rounded-lg text-[13px] font-medium border transition-colors ${
                    isDark
                      ? 'border-white/15 bg-white/10 hover:bg-white/15 text-white'
                      : 'border-black/10 bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSwitchWin95ModalOpen(false)
                    onRequestSwitchToWin95?.()
                  }}
                  className="py-1.5 px-3 rounded-lg text-[13px] font-medium bg-[#007AFF] hover:bg-[#0066d6] text-white transition-colors"
                >
                  Restart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <NotificationBanner />
      <Launchpad />
      <Spotlight />
      <Dock />
    </div>
  )
}
