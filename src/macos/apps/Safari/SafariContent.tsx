import { useEffect, useRef } from 'react'
import { TactilePortfolioView } from '../../../shared/TactilePortfolioView'
import { useThemeStore } from '../../store/useThemeStore'
import { useWindowStore } from '../../store/useWindowStore'

export function SafariContent() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const safariSection = useWindowStore(s => s.safariSection)
  const setSafariSection = useWindowStore(s => s.setSafariSection)
  const openResume = useWindowStore(s => s.openResume)
  const isDark = useThemeStore(s => s.resolvedTheme) === 'dark'

  const scrollToSection = (sectionId: string) => {
    const container = scrollContainerRef.current
    if (!container) return
    const target = container.querySelector<HTMLElement>(`[data-section="${sectionId}"]`)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  useEffect(() => {
    if (!safariSection) return
    const timer = window.setTimeout(() => {
      scrollToSection(safariSection)
      setSafariSection(null)
    }, 100)
    return () => window.clearTimeout(timer)
  }, [safariSection, setSafariSection])

  return (
    <div
      ref={scrollContainerRef}
      className={`flex-1 overflow-y-auto scroll-smooth transition-colors ${
        isDark ? 'bg-[#0b5a38]' : 'bg-[#0e633f]'
      }`}
      data-no-drag
    >
      <TactilePortfolioView onOpenResume={() => openResume('sde')} />
    </div>
  )
}
