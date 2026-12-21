// Inspect the rendered surface, not a slug list: a rail can fit on desktop
// and become a vertical document on a phone. Private guide pages work too.
export function scrollAxis(content, getStyle = getComputedStyle, doc = document.scrollingElement) {
  const rail = content.querySelector('.home-scroll, .folio-rail, .grid-preview__viewport')
  const scrollable = value => value === 'auto' || value === 'scroll'
  if (rail) {
    const css = getStyle(rail)
    if (scrollable(css.overflowX) && rail.scrollWidth > rail.clientWidth + 2) return 'x'
    if (scrollable(css.overflowY) && rail.scrollHeight > rail.clientHeight + 2) return 'y'
  }
  return doc && doc.scrollHeight > doc.clientHeight + 2 ? 'y' : 'none'
}
