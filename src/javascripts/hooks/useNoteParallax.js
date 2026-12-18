import { useLayoutEffect } from 'react'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const setTravel = (element, axis, distance) => {
  const name = `--notes-travel-${axis}`
  const value = distance.toFixed(2) + 'px'
  if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value)
}

function startHorizontal(viewport, layers, maxTravel) {
  let raf = 0
  // Use the rendered coordinates, not scrollLeft: the horizontal loop
  // can reorder the flex children at either end of the carousel.
  const paint = () => {
    raf = 0
    const frame = viewport.getBoundingClientRect()
    layers.forEach(layer => {
      const panel = layer.parentElement.getBoundingClientRect()
      const limit = Math.min(panel.width * .24, frame.width * .24, maxTravel)
      setTravel(layer, 'x', clamp((frame.left - panel.left) * .24, -limit, limit))
    })
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
  const resize = new ResizeObserver(queue)
  resize.observe(viewport)
  layers.forEach(layer => resize.observe(layer.parentElement))
  viewport.addEventListener('scroll', queue, { passive: true })
  paint()
  return () => {
    viewport.removeEventListener('scroll', queue)
    resize.disconnect()
    if (raf) cancelAnimationFrame(raf)
    layers.forEach(layer => layer.style.removeProperty('--notes-travel-x'))
  }
}

function startVertical(viewport, layers) {
  const entries = layers.map(layer => ({
    layer, notes: Array.from(layer.children, element => ({ element })),
  }))
  let raf = 0
  let needsMeasure = true
  let viewportWidth = window.innerWidth
  let anchor = window.innerHeight * .5

  // Keep the entire note, including its soft blur, between its panel's
  // edges. Read document coordinates and sizes only when the layout changes.
  const measure = y => {
    needsMeasure = false
    entries.forEach(entry => {
      const { layer, notes } = entry
      entry.top = layer.getBoundingClientRect().top + y
      const height = layer.clientHeight
      entry.bottom = entry.top + height
      notes.forEach(note => {
        const top = note.element.offsetTop
        const size = note.element.offsetHeight
        const limit = Math.min(68, height * .16)
        const min = 5 - top
        const max = height - top - size - 5
        note.center = top + size / 2
        note.min = Math.max(min, Math.min(max, -limit))
        note.max = Math.min(max, Math.max(min, limit))
      })
    })
  }
  const paint = () => {
    raf = 0
    const y = window.scrollY
    if (needsMeasure) measure(y)
    const scrollTop = Math.max(0, y)
    const mid = scrollTop + anchor
    const before = scrollTop - 128
    const after = scrollTop + window.innerHeight + 128
    // Culling uses cached document geometry too: no late observer activation
    // when the first note enters view, and no per-frame layout queries.
    for (const { notes, top, bottom } of entries) {
      if (bottom <= before || top >= after || bottom <= top) continue
      notes.forEach(note => {
        setTravel(note.element, 'y', clamp((mid - top - note.center) * .14, note.min, note.max))
      })
    }
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
  const invalidateLayout = () => {
    needsMeasure = true
    queue()
  }
  const onViewportResize = () => {
    // The address bar or in-app chrome changes only height during a swipe.
    // Keep that change from injecting a separate translation into the ink.
    if (window.innerWidth === viewportWidth) return
    viewportWidth = window.innerWidth
    anchor = window.innerHeight * .5
    invalidateLayout()
  }
  const resize = new ResizeObserver(invalidateLayout)
  resize.observe(viewport)
  entries.forEach(({ layer, notes }) => {
    resize.observe(layer)
    notes.forEach(({ element }) => resize.observe(element))
  })
  // Mobile content uses the document's native vertical scroll.
  window.addEventListener('scroll', queue, { passive: true })
  window.addEventListener('resize', onViewportResize, { passive: true })
  paint()
  return () => {
    window.removeEventListener('scroll', queue)
    window.removeEventListener('resize', onViewportResize)
    resize.disconnect()
    if (raf) cancelAnimationFrame(raf)
    entries.forEach(({ notes }) => notes.forEach(({ element }) => element.style.removeProperty('--notes-travel-y')))
  }
}

export default function useNoteParallax(viewportRef, {
  enabled = true, refreshKey = '', maxHorizontalTravel = Infinity
} = {}) {
  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!enabled || !viewport) return
    const mobile = window.matchMedia('(max-width: 700px)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const layers = Array.from(viewport.querySelectorAll('.home-notes'))
    let stopMotion
    const configure = () => {
      stopMotion?.()
      stopMotion = reduced.matches ? null : mobile.matches
        ? startVertical(viewport, layers)
        : startHorizontal(viewport, layers, maxHorizontalTravel)
    }
    mobile.addEventListener('change', configure)
    reduced.addEventListener('change', configure)
    configure()
    return () => {
      mobile.removeEventListener('change', configure)
      reduced.removeEventListener('change', configure)
      stopMotion?.()
    }
  }, [viewportRef, enabled, refreshKey, maxHorizontalTravel])
}
