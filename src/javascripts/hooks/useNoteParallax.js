import { useLayoutEffect } from 'react'

// Move only the handwriting relative to its own screen. The offset is measured
// from the *rendered* screen, not global scrollLeft: when the infinite loop
// reorders the flex children, the local coordinate and the motion stay continuous.
export default function useNoteParallax(viewportRef) {
  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const layers = Array.from(viewport.querySelectorAll('.home-notes'))
    let raf = 0
    const paint = () => {
      raf = 0
      if (media.matches) {
        layers.forEach(layer => layer.style.removeProperty('--notes-travel-x'))
        return
      }
      const frame = viewport.getBoundingClientRect()
      layers.forEach(layer => {
        const panel = layer.parentElement.getBoundingClientRect()
        // The lead and tail are capped; off-screen notes never streak when
        // their screen is reinserted at the opposite end of the carousel.
        const limit = Math.min(panel.width * .24, frame.width * .24)
        const travel = Math.max(-limit, Math.min(limit, (frame.left - panel.left) * .24))
        layer.style.setProperty('--notes-travel-x', travel.toFixed(2) + 'px')
      })
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
    const resize = new ResizeObserver(queue)
    resize.observe(viewport)
    layers.forEach(layer => resize.observe(layer.parentElement))
    viewport.addEventListener('scroll', queue, { passive:true })
    media.addEventListener('change', queue)
    paint()
    return () => {
      viewport.removeEventListener('scroll', queue)
      media.removeEventListener('change', queue)
      resize.disconnect()
      if (raf) cancelAnimationFrame(raf)
      layers.forEach(layer => layer.style.removeProperty('--notes-travel-x'))
    }
  }, [viewportRef])
}
