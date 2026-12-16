import { useLayoutEffect, useRef } from 'react'

// Three identical, non-interactive strips. Keep the viewport in the middle cycle.
export default function useInfiniteScroll() {
  const viewportRef = useRef(null)
  const stripRef = useRef(null)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const strip = stripRef.current
    if (!viewport || !strip) return

    let period = 0
    const mod = (x, n) => ((x % n) + n) % n
    function resize() {
      const next = strip.getBoundingClientRect().width
      if (!next || next === period) return
      const phase = period ? mod(viewport.scrollLeft, period) / period : 0
      period = next
      viewport.scrollLeft = period * (1 + phase)
    }
    function normalize() {
      if (!period) return
      const x = viewport.scrollLeft
      if (x < period || x >= 2 * period) {
        viewport.scrollLeft = period + mod(x, period)
      }
    }
    function wheel(event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
      const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1
      event.preventDefault()
      viewport.scrollLeft += event.deltaY * multiplier
      normalize()
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(viewport)
    observer.observe(strip)
    viewport.addEventListener('scroll', normalize, { passive: true })
    viewport.addEventListener('wheel', wheel, { passive: false })

    return () => {
      observer.disconnect()
      viewport.removeEventListener('scroll', normalize)
      viewport.removeEventListener('wheel', wheel)
    }
  }, [])

  return { viewportRef, stripRef }
}
