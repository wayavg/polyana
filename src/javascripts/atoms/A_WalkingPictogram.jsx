import React, { useEffect, useRef } from 'react'

let visibilityObserver
function observeVisibility(icon) {
  if (!('IntersectionObserver' in window)) return
  visibilityObserver ??= new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      target.dataset.runVisible = String(isIntersecting)
    })
  })
  visibilityObserver.observe(icon)
  return () => visibilityObserver.unobserve(icon)
}

export default function A_WalkingPictogram() {
  const iconRef = useRef(null)
  useEffect(() => observeVisibility(iconRef.current), [])
  return (
    <svg ref={iconRef} className="walking-pictogram" viewBox="0 0 68 88" aria-hidden="true" focusable="false">
      <g className="walking-pictogram__runner">
        <circle cx="45" cy="8" r="8" fill="currentColor" />
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path className="walking-pictogram__arm walking-pictogram__arm--back" strokeWidth="8" d="M37 20 24 25 17 38" />
          <path className="walking-pictogram__arm walking-pictogram__arm--front" strokeWidth="8" d="M50 28 55 38 64 41" />
          <path className="walking-pictogram__leg walking-pictogram__leg--back" strokeWidth="9" d="M31 53 24 64 5 70" />
          <path className="walking-pictogram__leg walking-pictogram__leg--front" strokeWidth="9" d="M35 51 47 64 48 83" />
        </g>
        <path fill="currentColor" d="M36 17c7-3 15 1 14 8l-7 25c-1 5-6 7-11 5-4-1-6-4-4-9l7-21-9 4-4-7z" />
      </g>
    </svg>
  )
}
