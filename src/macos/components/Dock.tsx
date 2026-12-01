import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useWindowStore, type AppType } from '../store/useWindowStore'
import { useThemeStore } from '../store/useThemeStore'
import { useSystemActionsStore } from '../store/useSystemActionsStore'
import { MAC_APP_ICONS } from './AppIcons'
import { playMacSound } from '../../pruthvios/soundEffects'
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
import trashDark from '@macos/assets/trash_dark.png'
import trashLight from '@macos/assets/trash_light.png'

interface DockItem {
  id: AppType | 'trash' | 'win95' | 'launchpad'
  label: string
  disabled?: boolean
  darkIcon: string
  lightIcon: string
}

const DOCK_ITEMS: DockItem[] = [
  { id: 'safari', label: 'Portfolio (Safari)', darkIcon: safariDark, lightIcon: safariLight },
  { id: 'launchpad', label: 'Launchpad', darkIcon: MAC_APP_ICONS.launchpad, lightIcon: MAC_APP_ICONS.launchpad },
  { id: 'finder', label: 'Projects (Finder)', darkIcon: finderDark, lightIcon: finderLight },
  { id: 'gallery', label: 'Photos', darkIcon: photosDark, lightIcon: photosLight },
  { id: 'contact', label: 'Contact', darkIcon: contactDark, lightIcon: contactLight },
  { id: 'terminal', label: 'Terminal', darkIcon: terminalDark, lightIcon: terminalLight },
  { id: 'win95', label: 'Windows 95', darkIcon: '/icons/95icon.png', lightIcon: '/icons/95icon.png' },
  { id: 'trash', label: 'Trash', disabled: true, darkIcon: trashDark, lightIcon: trashLight },
]

function getDesktopIconSize(distance: number | null): number {
  if (distance === null) return 52
  if (distance === 0) return 72
  if (distance === 1) return 61
  if (distance === 2) return 55
  return 52
}

function DockIcon({
  item,
  index,
  hoveredIndex,
  isDesktop,
  isOpen,
  onHoverChange,
}: {
  item: DockItem
  index: number
  hoveredIndex: number | null
  isDesktop: boolean
  isOpen: boolean
  onHoverChange: (index: number | null) => void
}) {
  const { openWindow, setIconPosition, toggleLaunchpad } = useWindowStore()
  const requestSwitchToWin95 = useSystemActionsStore(s => s.requestSwitchToWin95)
  const theme = useThemeStore(s => s.resolvedTheme)
  const ref = useRef<HTMLButtonElement>(null)

  const distance = hoveredIndex === null ? null : Math.abs(hoveredIndex - index)
  const isDirectlyHovered = distance === 0 && !item.disabled
  const targetSize = isDesktop
    ? item.disabled
      ? 52
      : getDesktopIconSize(distance)
    : 36
  const targetLift = isDesktop && !item.disabled && distance === 0 ? -8 : isDesktop && !item.disabled && distance === 1 ? -3 : 0

  useLayoutEffect(() => {
    if (ref.current && item.id !== 'trash' && item.id !== 'win95' && item.id !== 'launchpad') {
      const rect = ref.current.getBoundingClientRect()
      setIconPosition(item.id as AppType, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      })
    }
  }, [setIconPosition, item.id])

  const handleClick = () => {
    if (item.disabled) return
    playMacSound('appClick')
    if (item.id === 'launchpad') {
      toggleLaunchpad()
      return
    }
    if (item.id === 'win95') {
      requestSwitchToWin95()
      return
    }
    openWindow(item.id as AppType)
  }

  return (
    <div
      className="flex flex-col items-center relative"
      onMouseEnter={() => {
        if (isDesktop && !item.disabled) onHoverChange(index)
      }}
    >
      {/* Crisp floating label positioned cleanly above magnified icon */}
      {isDesktop && isDirectlyHovered && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          style={{ bottom: targetSize + Math.abs(targetLift) + 24 }}
          className={`pointer-events-none absolute px-3 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shadow-lg border ${
            theme === 'dark'
              ? 'border-white/15 bg-[#2a2a2e]/95 text-white'
              : 'border-black/10 bg-[#f8f8fb]/95 text-slate-900'
          }`}
        >
          {item.label}
          <span
            className={`absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 rotate-45 border-r border-b ${
              theme === 'dark'
                ? 'border-white/15 bg-[#2a2a2e]'
                : 'border-black/10 bg-[#f8f8fb]'
            }`}
          />
        </motion.div>
      )}

      {/* Animate pixel dimensions directly (instead of CSS scale transform) so 144x144 icons stay razor-sharp */}
      <motion.button
        ref={ref}
        type="button"
        onClick={handleClick}
        disabled={item.disabled}
        aria-label={item.label}
        animate={{
          width: targetSize,
          height: targetSize,
          y: targetLift,
        }}
        whileTap={item.disabled ? undefined : { y: targetLift + 3 }}
        transition={{ type: 'spring', stiffness: 460, damping: 28, mass: 0.55 }}
        style={{ width: targetSize, height: targetSize }}
        className={`p-0 rounded-[13px] flex items-center justify-center relative flex-shrink-0 ${
          item.disabled ? 'opacity-50 cursor-default' : 'cursor-pointer'
        }`}
      >
        <img
          src={theme === 'dark' ? item.darkIcon : item.lightIcon}
          alt={item.label}
          className="w-full h-full object-contain rounded-[13px] shadow-[0_6px_14px_rgba(0,0,0,0.35)]"
          draggable={false}
        />
      </motion.button>

      <motion.div
        animate={{ opacity: isOpen ? 1 : 0, scale: isOpen ? 1 : 0.4 }}
        className={`w-1 h-1 rounded-full mt-1 ${theme === 'dark' ? 'bg-white/85' : 'bg-slate-800/80'}`}
      />
    </div>
  )
}

export function Dock() {
  const { windows, launchpadOpen } = useWindowStore()
  const theme = useThemeStore(s => s.resolvedTheme)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  )
  const openTypes = new Set(windows.map(w => w.type))
  const isDark = theme === 'dark'

  useLayoutEffect(() => {
    const updateSize = () => setIsDesktop(window.innerWidth >= 640)
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  return (
    <nav aria-label="Application dock" className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-[9998] max-w-[calc(100vw-16px)]">
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 220, damping: 25 }}
        onMouseLeave={() => setHoveredIndex(null)}
        className="flex items-end gap-1.5 sm:gap-3.5 px-2 sm:px-4 py-2 sm:h-[74px] sm:pb-1.5 rounded-2xl"
        style={{
          background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.62)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(22px) saturate(180%)',
          border: isDark ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(255,255,255,0.75)',
          boxShadow: isDark
            ? '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15)'
            : '0 10px 32px rgba(15,23,42,0.2), inset 0 1px 0 rgba(255,255,255,0.9)',
        }}
      >
        {DOCK_ITEMS.map((item, idx) => (
          <DockIcon
            key={item.id}
            item={item}
            index={idx}
            hoveredIndex={hoveredIndex}
            isDesktop={isDesktop}
            onHoverChange={setHoveredIndex}
            isOpen={
              item.id === 'launchpad'
                ? launchpadOpen
                : item.id !== 'trash' && item.id !== 'win95' && openTypes.has(item.id as AppType)
            }
          />
        ))}
      </motion.div>
    </nav>
  )
}
