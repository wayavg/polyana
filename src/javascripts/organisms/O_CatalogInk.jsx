import React from 'react'
import { CATALOG_INK_STORIES } from '../molecules/M_HomeNotes.jsx'

const firstArtRow = 2
const lastArtRow = 5
const inkSpan = 2

// Every annotation starts in a free lane. Prefer two quiet tracks when
// available, otherwise continue into a neighboring work on the paper layer.
export function findCatalogInkColumns(works, trackCount) {
  if (!works.length) return []
  const tracks = Array.from({ length: trackCount + 1 }, () => ({ art: null, ink: new Set() }))
  for (const work of works) {
    for (let x = work.column; x < work.column + work.span; x += 1) tracks[x].art = work
  }

  const backgrounds = []
  const reserve = (column, row, rows, storyIndex, behind) => {
    if (column < 1 || column + inkSpan - 1 > trackCount || row + rows - 1 > lastArtRow) return false
    const pair = tracks.slice(column, column + inkSpan)
    for (const { art, ink } of pair) {
      if (art && art !== behind) return false
      for (let y = row; y < row + rows; y += 1) if (ink.has(y)) return false
    }
    for (const { ink } of pair) {
      for (let y = row; y < row + rows; y += 1) ink.add(y)
    }
    backgrounds.push({ column, row, rows, storyIndex, behind: behind?.id })
    return true
  }

  let story = 0
  for (let column = 1; column <= trackCount; column += 1) {
    if (tracks[column].art || tracks[column].ink.size) continue
    const storyIndex = story++ % CATALOG_INK_STORIES.length
    if (reserve(column, firstArtRow, lastArtRow - firstArtRow + 1, storyIndex)) continue

    // Borrow upper image rows, not the bottom band where the label and price
    // live. Let the existing long note alongside the road painting sit lower.
    const neighbors = [[column, tracks[column + 1]?.art], [column - 1, tracks[column - 1]?.art]]
    for (const [start, art] of neighbors) {
      if (!art) continue
      const rows = art.id === 'gorbunov-fabrika-road' ? art.rows - 1 : Math.min(2, art.rows - 1)
      if (reserve(start, art.row, rows, storyIndex, art)) break
    }
  }
  return backgrounds
}

export default function O_CatalogInk({ columns }) {
  return columns.map(({ column, row, rows, storyIndex, behind }) => {
    const alignment = behind ? 'center' : ['start', 'end', 'center', 'start'][storyIndex % 4]
    return <div key={column + ':' + row}
      className={'catalog-ink-column catalog-ink-column--wide' + (behind ? ' catalog-ink-column--behind' : '')}
      data-ink-alignment={alignment} data-ink-behind={behind}
      style={{ '--ink-columns': `${column} / span ${inkSpan}`, '--ink-rows': `${row} / span ${rows}` }} aria-hidden="true">
      <div className="catalog-ink-copy">
        {CATALOG_INK_STORIES[storyIndex].map(([, , , voice, text]) => <p key={text} data-note-voice={voice}>{text}</p>)}
      </div>
    </div>
  })
}
