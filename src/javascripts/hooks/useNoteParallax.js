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

const hundredths = value => Math.round(value * 100)

function setCatalogueRate(entries, maximum) {
  let rate = maximum
  for (const entry of entries) {
    if (!entry.active || entry.exit <= entry.enter) continue
    // A single linear derivative is safe even in the tightest aperture.
    rate = Math.min(rate, Math.max(0, entry.high - entry.low) / (entry.exit - entry.enter))
  }
  for (const entry of entries) {
    if (!entry.active) continue
    const span = (entry.exit - entry.enter) * rate
    const rest = clamp(0, entry.low + span / 2, entry.high - span / 2)
    entry.offset = hundredths(rest - (entry.enter + entry.exit) / 2 * rate)
  }
  return rate
}

function paintCatalogueNotes(entries, axis, distance, rate) {
  const phase = hundredths(distance * rate)
  for (const entry of entries) {
    if (!entry.active || distance < entry.enter - 160 || distance > entry.exit + 160) continue
    // The origin can differ so each paragraph stays in its own free cell,
    // but every visible note adds the identical displacement (rounded once).
    const visiblePhase = distance >= entry.enter && distance <= entry.exit
      ? phase
      : hundredths(clamp(distance, entry.enter, entry.exit) * rate)
    setTravel(entry.copy, axis, (entry.offset + visiblePhase) / 100)
  }
}

function startCatalogueHorizontal(viewport) {
  const columns = Array.from(viewport.querySelectorAll('.catalog-ink-column'), frame => ({
    frame, copy: frame.firstElementChild
  }))
  let raf = 0
  let needsMeasure = true
  let rate = 0
  let end = 0

  const measure = offset => {
    needsMeasure = false
    const left = viewport.getBoundingClientRect().left + viewport.clientLeft
    const frameWidth = viewport.clientWidth
    end = Math.max(0, viewport.scrollWidth - frameWidth)
    for (const entry of columns) {
      const { frame, copy } = entry
      const box = frame.getBoundingClientRect()
      entry.active = box.width > 0 && box.height > 0
      if (!entry.active) continue
      const start = box.left - left + offset
      entry.enter = clamp(start - frameWidth, 0, end)
      entry.exit = clamp(start + box.width, 0, end)
      // Centered copy, with room for its blur on each edge.
      const limit = Math.max(0, (box.width - copy.offsetWidth) / 2 - 7)
      entry.low = -limit
      entry.high = limit
    }
    rate = setCatalogueRate(columns, .19)
  }
  const paint = () => {
    raf = 0
    const offset = viewport.scrollLeft
    if (needsMeasure) measure(offset)
    paintCatalogueNotes(columns, 'x', clamp(offset, 0, end), rate)
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
  const resize = new ResizeObserver(() => {
    needsMeasure = true
    queue()
  })
  resize.observe(viewport)
  for (const { frame, copy } of columns) {
    resize.observe(frame)
    resize.observe(copy)
  }
  viewport.addEventListener('scroll', queue, { passive: true })
  paint()
  return () => {
    viewport.removeEventListener('scroll', queue)
    resize.disconnect()
    if (raf) cancelAnimationFrame(raf)
    columns.forEach(({ copy }) => copy.style.removeProperty('--notes-travel-x'))
  }
}

function startCatalogueVertical(viewport, layers) {
  const entries = layers.flatMap(frame => Array.from(frame.children, copy => ({ frame, copy })))
  const page = document.scrollingElement || document.documentElement
  let raf = 0
  let needsMeasure = true
  let viewportWidth = window.innerWidth
  let viewportHeight = window.innerHeight
  let rate = 0
  let end = 0

  const measure = offset => {
    needsMeasure = false
    // Reserve room for the expanding/collapsing browser bars without
    // recomputing the motion as a side effect of a height-only resize.
    const chrome = 128
    end = Math.max(0, page.scrollHeight - Math.max(1, viewportHeight - chrome))
    for (const entry of entries) {
      const { frame, copy } = entry
      const box = frame.getBoundingClientRect()
      entry.active = box.width > 0 && box.height > 0 && copy.offsetHeight > 0
      if (!entry.active) continue
      const start = box.top + offset
      entry.enter = clamp(start - viewportHeight - chrome, 0, end)
      entry.exit = clamp(start + box.height, 0, end)
      entry.low = 5 - copy.offsetTop
      entry.high = box.height - copy.offsetTop - copy.offsetHeight - 5
    }
    rate = setCatalogueRate(entries, .23)
  }
  const paint = () => {
    raf = 0
    const offset = window.scrollY
    if (needsMeasure) measure(offset)
    paintCatalogueNotes(entries, 'y', clamp(offset, 0, end), rate)
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
  const invalidateLayout = () => {
    needsMeasure = true
    queue()
  }
  const onViewportResize = () => {
    if (viewportWidth === window.innerWidth) return
    viewportWidth = window.innerWidth
    viewportHeight = window.innerHeight
    invalidateLayout()
  }
  const resize = new ResizeObserver(invalidateLayout)
  resize.observe(viewport)
  for (const { frame, copy } of entries) {
    resize.observe(frame)
    resize.observe(copy)
  }
  window.addEventListener('scroll', queue, { passive: true })
  window.addEventListener('resize', onViewportResize, { passive: true })
  paint()
  return () => {
    window.removeEventListener('scroll', queue)
    window.removeEventListener('resize', onViewportResize)
    resize.disconnect()
    if (raf) cancelAnimationFrame(raf)
    entries.forEach(({ copy }) => copy.style.removeProperty('--notes-travel-y'))
  }
}

export default function useNoteParallax(viewportRef, {
  enabled = true, refreshKey = '', horizontal = true, catalogue = false, maxHorizontalTravel = Infinity
} = {}) {
  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!enabled || !viewport) return
    const layers = Array.from(viewport.querySelectorAll('.home-notes'))
    if (!layers.length && (!catalogue || !viewport.querySelector('.catalog-ink-column'))) return
    const mobile = window.matchMedia('(max-width: 700px)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let stopMotion
    const configure = () => {
      stopMotion?.()
      const vertical = mobile.matches || !horizontal
      if (reduced.matches) stopMotion = null
      else if (catalogue) stopMotion = vertical
        ? startCatalogueVertical(viewport, layers) : startCatalogueHorizontal(viewport)
      else stopMotion = vertical
        ? startVertical(viewport, layers) : startHorizontal(viewport, layers, maxHorizontalTravel)
    }
    mobile.addEventListener('change', configure)
    reduced.addEventListener('change', configure)
    configure()
    return () => {
      mobile.removeEventListener('change', configure)
      reduced.removeEventListener('change', configure)
      stopMotion?.()
    }
  }, [viewportRef, enabled, refreshKey, horizontal, catalogue, maxHorizontalTravel])
}
