import { useEffect, useState } from 'react'

export const MOBILE_MENU_MEDIA = '(max-width: 700px)'

// A small directional threshold ignores finger jitter. Clamp rubber-band
// overscroll so releasing the gesture at either end doesn't reverse the menu.
export default function useMobileMenuVisibility(rootRef, isOpen, routeKey) {
  const [isHidden, setHidden] = useState(false)
  useEffect(() => {
    const media = window.matchMedia(MOBILE_MENU_MEDIA)
    const page = document.scrollingElement || document.documentElement
    let surface = page
    let previous = 0
    let turn = 0
    let direction = 0

    const read = el => Math.max(0, Math.min(el.scrollTop, el.scrollHeight - el.clientHeight))
    const reset = () => {
      surface = page
      previous = turn = read(page)
      direction = 0
      setHidden(false)
    }
    function onScroll(event) {
      if (!media.matches || isOpen) return
      const el = event.target === document ? page : event.target
      // Menus, dialogs, selects and other nested controls don't count as a
      // page scroll. Also accept a <main> if the route owns its scroll surface.
      if (el !== page && !(el instanceof HTMLElement && el.matches('main.home-scroll, main.folio-rail, main.folio-document'))) return
      const y = read(el)
      if (surface !== el) {
        surface = el
        previous = turn = direction = 0
      }
      if (y <= 12 || rootRef.current?.contains(document.activeElement)) {
        previous = turn = y
        direction = 0
        setHidden(false)
        return
      }
      const nextDirection = Math.sign(y - previous)
      if (!nextDirection) return
      if (direction !== nextDirection) turn = previous
      direction = nextDirection
      previous = y
      if (direction > 0 && y > 52 && y - turn >= 10) setHidden(true)
      if (direction < 0 && turn - y >= 8) setHidden(false)
    }
    reset()
    if (isOpen) return
    document.addEventListener('scroll', onScroll, { capture: true, passive: true })
    media.addEventListener('change', reset)
    return () => {
      document.removeEventListener('scroll', onScroll, true)
      media.removeEventListener('change', reset)
    }
  }, [rootRef, isOpen, routeKey])
  return isHidden && !isOpen
}
