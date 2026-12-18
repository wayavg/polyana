import React from 'react'
import { CATALOG_INK_MARGINS, CATALOG_INK_STORIES } from '../molecules/M_HomeNotes.jsx'

const firstArtRow = 2
const lastArtRow = 5

// An ink column can only occupy cells left unclaimed by the art footprints.
// These are background apertures in the current grid, never additional tracks.
export function findCatalogInkColumns(works, trackCount) {
  if (!works.length) return []
  const filled = Array.from({ length: trackCount + 1 }, () => new Set())
  for (const { column, span, row, rows } of works) {
    for (let x = column; x < column + span; x += 1) {
      for (let y = row; y < row + rows; y += 1) filled[x].add(y)
    }
  }

  const backgrounds = []
  for (let column = 1; column <= trackCount; column += 1) {
    if (!filled[column].size) {
      backgrounds.push({ column, row: firstArtRow, rows: 4, margin: false })
    }
  }
  works.forEach(({ column, span, row, rows }, index) => {
    if (span < 2 || index % 3 === 2) return
    const freeRow = row > firstArtRow ? row - 1 : row + rows
    if (freeRow > lastArtRow) return
    for (let x = column; x < column + span; x += 1) {
      if (!filled[x].has(freeRow)) backgrounds.push({ column: x, row: freeRow, rows: 1, margin: true })
    }
  })
  return backgrounds.sort((a, b) => a.column - b.column || a.row - b.row)
}

export default function O_CatalogInk({ columns }) {
  let story = 0
  let margin = 0
  return columns.map(({ column, row, rows, margin: small }) => {
    const ordinal = small ? margin++ : story++
    const fragments = small
      ? [CATALOG_INK_MARGINS[ordinal % CATALOG_INK_MARGINS.length]]
      : CATALOG_INK_STORIES[ordinal % CATALOG_INK_STORIES.length]
    const alignment = small ? 'center' : ['start', 'end', 'center', 'start'][ordinal % 4]
    return <div key={column + ':' + row} className={'catalog-ink-column' + (small ? ' catalog-ink-column--margin' : '')}
      data-ink-alignment={alignment} style={{ gridColumn: column + ' / span 1', gridRow: `${row} / span ${rows}` }} aria-hidden="true">
      <div className="catalog-ink-copy">
        {fragments.map(([, , , voice, text]) => <p key={text} data-note-voice={voice}>{text}</p>)}
      </div>
    </div>
  })
}
