import React, { useLayoutEffect, useRef } from 'react'

function CatalogChip({ children, pressed, onClick }) {
  return <button type="button" className="catalog-chip" aria-pressed={pressed} onClick={onClick}>
    <span>{children}</span>
    <span className="catalog-chip__hanger" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" focusable="false">
        <path d="M8.9 6.1a3.1 3.1 0 1 1 5 2.45C13 9.2 12 9.6 12 11v.7m0 0 9 5.18c1.15.67.68 2.4-.65 2.4H3.65c-1.33 0-1.8-1.73-.65-2.4l9-5.18Z"
          stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  </button>
}

export function CatalogChipGroup({ label, allLabel, items, value, onChange, format = item => item }) {
  return <div className="catalog-chip-group" role="group" aria-label={label}>
    <CatalogChip pressed={!value} onClick={() => onChange('')}>{allLabel}</CatalogChip>
    {items.map(item => <CatalogChip key={item} pressed={value === item}
      onClick={() => onChange(item)}>{format(item)}</CatalogChip>)}
  </div>
}

function revealChip(rail, chip) {
  if (!chip || rail.scrollWidth <= rail.clientWidth) return
  const item = chip.getBoundingClientRect()
  const viewport = rail.getBoundingClientRect()
  const room = 6 // Keep the focus outline inside the clipped rail.
  const delta = Math.min(0, item.left - viewport.left - room) ||
    Math.max(0, item.right - viewport.right + room)
  if (delta) rail.scrollLeft += delta
}

export function SwipeChips({ label, allLabel, items, value, onChange, format = item => item }) {
  const railRef = useRef(null)
  // Deep links can select an item that starts outside the viewport. Subsequent
  // taps leave the user's swipe position alone; keyboard focus stays visible.
  useLayoutEffect(() => {
    const rail = railRef.current
    revealChip(rail, rail.querySelector('[aria-pressed="true"]'))
  }, [])

  const onFocus = ({ currentTarget, target }) => {
    if (target.matches('button:focus-visible')) revealChip(currentTarget, target)
  }
  return <div ref={railRef} className="mobile-catalog-filters__rail" role="group" aria-label={label} onFocus={onFocus}>
    <button className="mobile-catalog-filters__chip" type="button" aria-pressed={!value}
      onClick={() => onChange('')}>{allLabel}</button>
    {items.map(item => <button key={item} className="mobile-catalog-filters__chip" type="button"
      aria-pressed={value === item} onClick={() => onChange(item)}>{format(item)}</button>)}
  </div>
}

export function revealCatalogChipOnFocus({ currentTarget, target }) {
  if (!target.matches('.catalog-chip') || currentTarget.scrollWidth <= currentTarget.clientWidth) return
  const chip = target.getBoundingClientRect()
  const rail = currentTarget.getBoundingClientRect()
  const edge = 5 // Room for the button's keyboard focus ring.
  const delta = Math.min(0, chip.left - rail.left - edge) || Math.max(0, chip.right - rail.right + edge)
  if (delta) currentTarget.scrollLeft += delta
}
