import { useEffect, useRef } from 'react'

export default function useHorizontalWheel({ enabled, acrossLayout = false }) {
  const ref = useRef(null)
  const layoutRef = useRef(null)

  useEffect(() => {
    const viewport = ref.current
    const surface = acrossLayout ? layoutRef.current : viewport
    if (!enabled || !viewport || !surface) return

    const mobile = window.matchMedia('(max-width: 700px)')
    const wheel = event => {
      if (mobile.matches || event.defaultPrevented || !event.cancelable) return
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.target.closest?.('dialog, [role="dialog"], .purchase-overlay, .compact-menu, select, input, textarea, [contenteditable="true"]')) return
      if (viewport.scrollWidth <= viewport.clientWidth + 1) return
      // True horizontal trackpad gestures keep their native scroll target.
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
      // A horizontal-only catalogue can report a few pixels of clipped vertical
      // overflow. Unlike a vertically scrollable rail, it cannot consume the gesture.
      if (!acrossLayout) {
        const maxY = viewport.scrollHeight - viewport.clientHeight
        if (maxY > 1 && ((event.deltaY > 0 && viewport.scrollTop < maxY - 1) ||
          (event.deltaY < 0 && viewport.scrollTop > 1))) return
      }

      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1
      viewport.scrollLeft += event.deltaY * unit
    }

    surface.addEventListener('wheel', wheel, { passive: false })
    return () => surface.removeEventListener('wheel', wheel)
  }, [enabled, acrossLayout])

  return { ref, layoutRef }
}
