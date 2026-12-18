import { useLayoutEffect } from 'react'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const setTravel = (element, axis, distance) => {
  const name = `--notes-travel-${axis}`
  const value = distance.toFixed(2) + 'px'
  if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value)
}

function startHorizontal(viewport, layers) {
  let raf = 0
  // Use the rendered coordinates, not scrollLeft: the horizontal loop
  // can reorder the flex children at either end of the carousel.
  const paint = () => {
    raf = 0
    const frame = viewport.getBoundingClientRect()
    layers.forEach(layer => {
      const panel = layer.parentElement.getBoundingClientRect()
      const limit = Math.min(panel.width * .24, frame.width * .24)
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
  const byPanel = new Map(layers.map(layer => [layer.parentElement, {
    layer, notes: Array.from(layer.children, element => ({ element })),
  }]))
  const visible = new Set()
  let raf = 0
  let needsMeasure = true

  // Keep the entire note, including its soft blur, between its panel's
  // edges. Measuring sizes on resize also covers late image/font loading.
  const measure = () => {
    needsMeasure = false
    byPanel.forEach(({ layer, notes }) => {
      const height = layer.clientHeight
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
    if (needsMeasure) measure()
    const mid = window.innerHeight * .5
    // Read the active layers first, then write their transforms. Each note
    // follows its own viewport position even in a section several screens tall.
    const positions = Array.from(visible, panel => {
      const entry = byPanel.get(panel)
      return [entry.notes, entry.layer.getBoundingClientRect().top]
    })
    for (const [notes, top] of positions) {
      notes.forEach(note => {
        // Mobile's longer track means the ink keeps moving over most
        // of a visible viewport rather than hitting the cap at mid-screen.
        setTravel(note.element, 'y', clamp((mid - top - note.center) * .14, note.min, note.max))
      })
    }
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
  const resize = new ResizeObserver(() => {
    needsMeasure = true
    queue()
  })
  resize.observe(viewport)
  const intersection = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visible.add(target)
      else visible.delete(target)
    })
    queue()
  }, { rootMargin: '64px 0px' }) : null
  byPanel.forEach(({ layer, notes }, panel) => {
    if (intersection) intersection.observe(panel)
    else visible.add(panel)
    resize.observe(layer)
    notes.forEach(({ element }) => resize.observe(element))
  })
  // Mobile content uses the document's native vertical scroll.
  window.addEventListener('scroll', queue, { passive: true })
  window.addEventListener('resize', queue, { passive: true })
  queue()
  return () => {
    window.removeEventListener('scroll', queue)
    window.removeEventListener('resize', queue)
    resize.disconnect()
    intersection?.disconnect()
    if (raf) cancelAnimationFrame(raf)
    byPanel.forEach(({ notes }) => notes.forEach(({ element }) => element.style.removeProperty('--notes-travel-y')))
  }
}

export default function useNoteParallax(viewportRef) {
  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const mobile = window.matchMedia('(max-width: 700px)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const layers = Array.from(viewport.querySelectorAll('.home-notes'))
    let stopMotion
    const configure = () => {
      stopMotion?.()
      stopMotion = reduced.matches ? null : mobile.matches
        ? startVertical(viewport, layers)
        : startHorizontal(viewport, layers)
    }
    mobile.addEventListener('change', configure)
    reduced.addEventListener('change', configure)
    configure()
    return () => {
      mobile.removeEventListener('change', configure)
      reduced.removeEventListener('change', configure)
      stopMotion?.()
    }
  }, [viewportRef])
}
