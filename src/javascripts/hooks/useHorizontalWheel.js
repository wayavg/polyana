import { useEffect, useRef } from 'react'

// Finite home composition; the infinite loop will be attached once all blocks exist.
export default function useHorizontalWheel() {
  const ref = useRef(null)
  useEffect(() => {
    const viewport = ref.current
    if (!viewport) return
    const wheel = event => {
      if (window.matchMedia('(max-width: 700px)').matches) return
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.target.closest?.('[role="dialog"], .purchase-overlay')) return
      if (viewport.scrollWidth <= viewport.clientWidth + 1) return
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
      const maxY = viewport.scrollHeight - viewport.clientHeight
      if (maxY > 1 && ((event.deltaY > 0 && viewport.scrollTop < maxY - 1) ||
        (event.deltaY < 0 && viewport.scrollTop > 1))) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1
      viewport.scrollLeft += event.deltaY * unit
    }
    viewport.addEventListener('wheel', wheel, { passive: false })
    return () => viewport.removeEventListener('wheel', wheel)
  }, [])
  return ref
}
