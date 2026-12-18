import React from 'react'
import { CATALOG_INK_MARGINS, CATALOG_INK_STORIES } from '../molecules/M_HomeNotes.jsx'

const firstArtRow = 2
const lastArtRow = 5
const wideMarginFragments = [
  CATALOG_INK_STORIES[0][2], CATALOG_INK_STORIES[6][0],
  CATALOG_INK_STORIES[1][1], CATALOG_INK_STORIES[4][1],
  CATALOG_INK_STORIES[2][0], CATALOG_INK_STORIES[5][1]
]

// An ink column can only occupy cells left unclaimed by the art footprints.
// These are background apertures in the current grid, never additional tracks.
export function findCatalogInkColumns(works, trackCount) {
  if (!works.length) return []
  const filled = Array.from({ length: trackCount + 1 }, () => new Set())
  const occupy = (column, row, span, rows) => {
    for (let x = column; x < column + span; x += 1) {
      for (let y = row; y < row + rows; y += 1) filled[x].add(y)
    }
  }
  for (const { column, span, row, rows } of works) occupy(column, row, span, rows)

  const backgrounds = []
  const room = (column, row, span, rows) => {
    if (column < 1 || column + span - 1 > trackCount || row + rows - 1 > lastArtRow) return false
    for (let x = column; x < column + span; x += 1) {
      for (let y = row; y < row + rows; y += 1) {
        if (filled[x].has(y)) return false
      }
    }
    return true
  }
  const reserve = (column, row, span, rows, details = {}) => {
    if (!room(column, row, span, rows)) return false
    backgrounds.push({ column, row, span, rows, ...details })
    occupy(column, row, span, rows)
    return true
  }

  let story = 0
  for (let column = 1; column <= trackCount; column += 1) {
    if (!room(column, firstArtRow, 1, 4)) continue
    const storyIndex = story++ % CATALOG_INK_STORIES.length
    // Short filtered rails can expose a genuine second empty column.
    if (reserve(column, firstArtRow, 2, 4, { storyIndex })) continue
    // The foundry fragments read as a single note. Above a lower-anchored
    // work, continue the paragraph into its free top cell rather than
    // breaking the text into two narrow stacks next to the work.
    // Sparse cuts and the terminal gap keep their whole empty column:
    // a right-aligned card with a long caption may grow into its top cell.
    const borrowTop = works.length > 3 && column < trackCount
    if (storyIndex === 1 && borrowTop && [column, column - 1].some(start =>
      reserve(start, firstArtRow, 2, 1, { storyIndex, band: true, gapColumn: column }))) {
      reserve(column, firstArtRow + 1, 1, 3, { margin: true, bandCompanion: true })
      continue
    }
    reserve(column, firstArtRow, 1, 4, { storyIndex })
  }

  let marginGroup = 0
  works.forEach(({ column, span, row, rows }, index) => {
    if (span < 2 || index % 3 === 2) return
    const freeRow = row > firstArtRow ? row - 1 : row + rows
    if (freeRow > lastArtRow) return
    // Alternate a single full fragment across the free pair with narrow
    // annotations. Art, its captions and the cells they claim are untouched.
    const wide = marginGroup++ % 3 !== 1
    if (wide && reserve(column, freeRow, 2, 1, { margin: true })) return
    for (let x = column; x < column + span; x += 1) reserve(x, freeRow, 1, 1, { margin: true })
  })
  return backgrounds.sort((a, b) => a.column - b.column || a.row - b.row)
}

export default function O_CatalogInk({ columns }) {
  let margin = 0
  return columns.map(({ column, row, span, rows, storyIndex, band, bandCompanion, gapColumn, margin: small }) => {
    const wide = span === 2
    const marginNotes = wide ? wideMarginFragments : CATALOG_INK_MARGINS
    const fragments = small ? [marginNotes[margin++ % marginNotes.length]] : CATALOG_INK_STORIES[storyIndex]
    const alignment = small || band ? 'center' : ['start', 'end', 'center', 'start'][storyIndex % 4]
    const className = ['catalog-ink-column', small && 'catalog-ink-column--margin',
      wide && 'catalog-ink-column--wide', band && 'catalog-ink-column--band',
      bandCompanion && 'catalog-ink-column--band-companion'].filter(Boolean).join(' ')
    return <div key={column + ':' + row} className={className} data-ink-alignment={alignment}
      style={{ '--ink-columns': `${column} / span ${span}`, '--ink-rows': `${row} / span ${rows}`,
        '--ink-band-gap': band ? `${gapColumn} / span 1` : undefined }} aria-hidden="true">
      <div className="catalog-ink-copy">
        {band
          ? <p data-note-voice={fragments[0][3]}>{fragments.map(note => note[4]).join(' ')}</p>
          : fragments.map(([, , , voice, text]) => <p key={text} data-note-voice={voice}>{text}</p>)}
      </div>
    </div>
  })
}
