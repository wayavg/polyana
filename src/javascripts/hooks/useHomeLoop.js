import { useCallback, useLayoutEffect, useRef } from 'react'

const mod = (value, count) => ((value % count) + count) % count

// A single set of live React screens, rotated by CSS flex order.
// Rebase the scroll position and ordering together, before the next paint.
export default function useHomeLoop() {
  const ref = useRef(null)
  const resetRef = useRef(null)
  const returnToHero = useCallback((focusHeading = false) => resetRef.current?.(focusHeading), [])

  useLayoutEffect(() => {
    const viewport = ref.current
    if (!viewport) return
    const media = window.matchMedia('(min-width: 701px)')
    let screens = []
    let width = 0
    let start = 0
    let enabled = false
    let rebasing = false
    const anchor = () => Math.floor((screens.length - 1) / 2)
    const hasDialog = () => Boolean(document.querySelector('.purchase-overlay'))
    const collect = () => Array.from(viewport.children).filter(node => node.classList.contains('horizontal-screen'))

    function orderFrom(index) {
      start = mod(index, screens.length)
      screens.forEach((screen, i) => {
        screen.style.order = String(mod(i - start, screens.length))
      })
    }

    function position(x) {
      if (!enabled || !width || rebasing || hasDialog()) return
      const count = screens.length
      // Retain a complete neighbouring screen on either side of the viewport.
      if (x >= width && x < (count - 2) * width) {
        viewport.scrollLeft = x
        return
      }
      const physicalIndex = Math.floor(x / width)
      const phase = x - physicalIndex * width
      const logicalIndex = mod(start + physicalIndex, count)
      rebasing = true
      orderFrom(logicalIndex - anchor())
      viewport.scrollLeft = anchor() * width + phase
      rebasing = false
    }

    function resize() {
      const next = collect()
      const nextWidth = viewport.clientWidth
      if (!media.matches || next.length < 3 || !nextWidth) {
        screens.forEach(screen => screen.style.removeProperty('order'))
        next.forEach(screen => screen.style.removeProperty('order'))
        if (enabled) viewport.scrollLeft = 0
        enabled = false
        width = 0
        screens = next
        return
      }
      if (enabled && width === nextWidth && next.length === screens.length &&
        next.every((screen, index) => screen === screens[index])) return
      // Preserve the logical screen and progress through it when resizing.
      const offset = enabled && width ? viewport.scrollLeft / width : 0
      const logicalIndex = enabled && screens.length ? mod(start + Math.floor(offset), screens.length) : 0
      const phase = offset - Math.floor(offset)
      screens = next
      width = nextWidth
      enabled = true
      rebasing = true
      orderFrom(logicalIndex - anchor())
      viewport.scrollLeft = (anchor() + phase) * width
      rebasing = false
    }

    function onScroll() {
      if (!enabled || rebasing || hasDialog()) return
      const x = viewport.scrollLeft
      if (x < width || x >= (screens.length - 2) * width) position(x)
    }

    function onWheel(event) {
      if (!enabled || rebasing || hasDialog() || event.ctrlKey || event.metaKey ||
        event.target.closest?.('[role="dialog"], .purchase-overlay')) return
      const horizontal = Math.abs(event.deltaX) >= Math.abs(event.deltaY)
      const delta = horizontal ? event.deltaX : event.deltaY
      if (!delta) return
      // Let genuine vertical overflow remain accessible on short screens.
      const maxY = viewport.scrollHeight - viewport.clientHeight
      if (!horizontal && !event.shiftKey && maxY > 1 &&
        ((delta > 0 && viewport.scrollTop < maxY - 1) ||
          (delta < 0 && viewport.scrollTop > 1))) return
      if (!event.cancelable) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1
      position(viewport.scrollLeft + delta * unit)
    }

    resetRef.current = (focusHeading) => {
      resize()
      const heroIndex = screens.findIndex(screen => screen.classList.contains('home-hero'))
      if (enabled && heroIndex !== -1) {
        // scrollLeft=0 is an arbitrary screen in the loop. Recenter the
        // real hero in the same frame so a wheel event can't see a stale order.
        const oldStart = start, oldOffset = viewport.scrollLeft
        rebasing = true
        orderFrom(heroIndex - anchor())
        viewport.scrollTo({ left: anchor() * width, top: 0, behavior: 'instant' })
        rebasing = false
        // At the center of the loop, order can move while scrollLeft does
        // not. Notify the ink parallax about that virtual scroll too.
        if (start !== oldStart && viewport.scrollLeft === oldOffset)
          viewport.dispatchEvent(new Event('scroll'))
      } else {
        viewport.scrollTo({ left: 0, top: 0, behavior: 'instant' })
      }
      window.scrollTo({ left: 0, top: 0, behavior: 'instant' })
      if (focusHeading) screens[heroIndex]?.querySelector('#home-hero-title')?.focus({ preventScroll: true })
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(viewport)
    const mutation = new MutationObserver(resize)
    mutation.observe(viewport, { childList: true })
    media.addEventListener('change', resize)
    viewport.addEventListener('scroll', onScroll, { passive: true })
    viewport.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      resetRef.current = null
      observer.disconnect()
      mutation.disconnect()
      media.removeEventListener('change', resize)
      viewport.removeEventListener('scroll', onScroll)
      viewport.removeEventListener('wheel', onWheel)
      screens.forEach(screen => screen.style.removeProperty('order'))
    }
  }, [])

  return { ref, returnToHero }
}
