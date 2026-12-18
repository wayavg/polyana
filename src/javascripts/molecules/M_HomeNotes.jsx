import React from 'react'

// Decorative notes use the actual supplied typeface. Coordinates are fractions
// of the design's 1440 × 800 screen, so they follow the responsive composition.
const SLOTS = {
  'home-hero': [[49, 4, 50], [74, 54, 25]],
  'home-address-screen': [[24, 53, 50], [24, 74, 25]],
  'home-event-screen': [[24, 4, 50]],
  'home-artist-screen--1': [[0, 5, 48], [0, 22, 48], [50, 52, 48]],
  'home-artist-screen--2': [[24, 25, 50]],
  'home-artist-screen--3': [[0, 44, 48], [49, 52, 32]],
  'home-works-screen--ded': [[24, 52, 48]],
  'home-exit-screen': [[24, 4, 50]],
  'home-about-screen': [[24, 4, 48], [24, 35, 48]],
  'home-works-screen--pair': [[24, 53, 48], [24, 74, 25]],
  'home-works-screen--distance': [[0, 3, 48], [0, 27, 48], [0, 54, 48], [49, 3, 48], [49, 27, 48]]
}
const OPENING = 'они существуют рядом, сталкиваются и меняют друг друга.'
const CLOSING = 'общее здесь рождается не из сходства, а из самого процесса.'
const NOTE = OPENING + ' ' + CLOSING

// The shorter, fully written notes leave space for the next row or the
// bottom of the viewport, rather than hiding half of a repeated paragraph.
function noteFor(y, width) {
  if (width <= 25) return 'общее рождается в процессе.'
  if (width <= 32 || y >= 52) return OPENING
  return NOTE
}
export default function M_HomeNotes({ screen }) {
  const key = screen.split(' ').reverse().find(name => SLOTS[name])
  if (!key) return null
  return <div className="home-notes" aria-hidden="true">
    {SLOTS[key].map(([x, y, width], i) => <p key={i}
      data-mobile-edge={x >= 49 || (x === 24 && i % 2 === 0) ? 'right' : 'left'}
      style={{ '--note-desktop-left': x + '%', '--note-desktop-width': width + '%', top: y + '%' }}>
      {noteFor(y, width)}
    </p>)}
  </div>
}
