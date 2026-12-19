import { useLayoutEffect } from 'react'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const setTravel = (element, axis, distance) => {
  const name = `--notes-travel-${axis}`
  const value = distance.toFixed(2) + 'px'
  if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value)
}

const hundredths = value => Math.round(value * 100)
const blurInset = 7

// Measure the interval in which the copy can be on screen, allowing for
// its motion and the soft edge of the ink. Outside it, holding the endpoint
// is invisible. All notes on the page use a single rate inside the interval.
function inkWindow(note, start, end, size, phaseBefore, phaseAfter, limit, minPhase, maxPhase) {
  note.low = Math.max(-limit, Math.min(0, blurInset - start))
  note.high = Math.min(limit, Math.max(0, size - end - blurInset))
  note.enter = clamp(start + note.low - phaseBefore - blurInset, minPhase, maxPhase)
  note.exit = clamp(end + note.high + phaseAfter + blurInset, minPhase, maxPhase)
  note.active = note.exit > note.enter
}

function fitInkWindows(notes, preferredRate) {
  const active = notes.filter(note => note.active)
  const rate = active.reduce((rate, { low, high, enter, exit }) =>
    Math.min(rate, (high - low) / (exit - enter)), preferredRate)
  for (const note of active) {
    // Stay as close as possible to the original position at the rest point.
    note.origin = clamp(-note.rest * rate, note.low - note.enter * rate, note.high - note.exit * rate)
  }
  return rate
}

function paintInk(note, axis, phase, rate) {
  if (!note.active) return
  setTravel(note.element, axis, note.origin + clamp(phase, note.enter, note.exit) * rate)
}

function startHorizontal(viewport, layers) {
  const entries = layers.map(layer => ({
    layer, notes: Array.from(layer.children, element => ({ element, rest: 0 })),
  }))
  const notes = entries.flatMap(entry => entry.notes)
  let raf = 0
  let needsMeasure = true
  let rate = 0
  let canScroll = false

  const measure = width => {
    needsMeasure = false
    canScroll = viewport.scrollWidth > viewport.clientWidth
    if (!canScroll) {
      notes.forEach(({ element }) => element.style.removeProperty('--notes-travel-x'))
      return
    }
    const range = document.createRange()
    for (const { layer, notes } of entries) {
      const panel = layer.parentElement.getBoundingClientRect()
      for (const note of notes) {
        const { element } = note
        range.selectNodeContents(element)
        // The layout box may span two complete tracks. The ink does not.
        const ink = range.getBoundingClientRect()
        note.active = false
        if (!ink.width || !ink.height || !panel.width) continue
        const shifted = parseFloat(element.style.getPropertyValue('--notes-travel-x')) || 0
        inkWindow(note, ink.left - panel.left - shifted, ink.right - panel.left - shifted,
          panel.width, width, 0, Math.min(144, width * .12), -Infinity, Infinity)
      }
    }
    rate = fitInkWindows(notes, .12)
  }
  const paint = () => {
    raf = 0
    const frame = viewport.getBoundingClientRect()
    if (needsMeasure) measure(frame.width)
    if (!canScroll) return
    // Rendered coordinates survive the home loop's flex reordering and
    // scrollLeft rebasing. New phases are read before any style writes.
    const positions = entries.map(({ layer }) => frame.left - layer.parentElement.getBoundingClientRect().left)
    entries.forEach(({ notes }, index) => {
      notes.forEach(note => paintInk(note, 'x', positions[index], rate))
    })
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
  const invalidateLayout = () => {
    needsMeasure = true
    queue()
  }
  const resize = new ResizeObserver(invalidateLayout)
  resize.observe(viewport)
  for (const { layer, notes } of entries) {
    resize.observe(layer)
    notes.forEach(({ element }) => resize.observe(element))
  }
  document.fonts?.addEventListener('loadingdone', invalidateLayout)
  viewport.addEventListener('scroll', queue, { passive: true })
  paint()
  return () => {
    viewport.removeEventListener('scroll', queue)
    document.fonts?.removeEventListener('loadingdone', invalidateLayout)
    resize.disconnect()
    if (raf) cancelAnimationFrame(raf)
    notes.forEach(({ element }) => element.style.removeProperty('--notes-travel-x'))
  }
}

function startVertical(viewport, layers) {
  const entries = layers.map(layer => ({
    layer, notes: Array.from(layer.children, element => ({ element })),
  }))
  const notes = entries.flatMap(entry => entry.notes)
  const page = document.scrollingElement || document.documentElement
  const chrome = 128
  let raf = 0
  let needsMeasure = true
  let viewportWidth = window.innerWidth
  let viewportHeight = window.innerHeight
  let rate = 0
  let end = 0

  const measure = y => {
    needsMeasure = false
    end = Math.max(0, page.scrollHeight - Math.max(1, viewportHeight - chrome))
    for (const { layer, notes } of entries) {
      const box = layer.getBoundingClientRect()
      const top = box.top + y
      for (const note of notes) {
        const { element } = note
        const height = element.offsetHeight
        const start = element.offsetTop
        note.active = false
        if (!height || !box.height) continue
        inkWindow(note, start, start + height, box.height,
          viewportHeight + chrome, 0, Math.min(115, box.height * .22), -top, end - top)
        note.enter += top
        note.exit += top
        note.rest = top + start + height / 2 - viewportHeight / 2
      }
    }
    rate = fitInkWindows(notes, .14)
  }
  const paint = () => {
    raf = 0
    const y = window.scrollY
    if (needsMeasure) measure(y)
    const phase = clamp(y, 0, end)
    notes.forEach(note => paintInk(note, 'y', phase, rate))
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint) }
  const invalidateLayout = () => {
    needsMeasure = true
    queue()
  }
  const onViewportResize = () => {
    // Height-only changes from a browser bar do not add a separate motion.
    if (window.innerWidth === viewportWidth) return
    viewportWidth = window.innerWidth
    viewportHeight = window.innerHeight
    invalidateLayout()
  }
  const resize = new ResizeObserver(invalidateLayout)
  resize.observe(viewport)
  for (const { layer, notes } of entries) {
    resize.observe(layer)
    notes.forEach(({ element }) => resize.observe(element))
  }
  window.addEventListener('scroll', queue, { passive: true })
  window.addEventListener('resize', onViewportResize, { passive: true })
  paint()
  return () => {
    window.removeEventListener('scroll', queue)
    window.removeEventListener('resize', onViewportResize)
    resize.disconnect()
    if (raf) cancelAnimationFrame(raf)
    notes.forEach(({ element }) => element.style.removeProperty('--notes-travel-y'))
  }
}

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
  enabled = true, refreshKey = '', horizontal = true, catalogue = false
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
        ? startVertical(viewport, layers) : startHorizontal(viewport, layers)
    }
    mobile.addEventListener('change', configure)
    reduced.addEventListener('change', configure)
    configure()
    return () => {
      mobile.removeEventListener('change', configure)
      reduced.removeEventListener('change', configure)
      stopMotion?.()
    }
  }, [viewportRef, enabled, refreshKey, horizontal, catalogue])
}
