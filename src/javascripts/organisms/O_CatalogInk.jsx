import React from 'react'
import { CATALOG_INK_MARGINS, CATALOG_INK_STORIES } from '../molecules/M_HomeNotes.jsx'

const firstArtRow = 2
const lastArtRow = 5
// Selected pauses open into the next work: the paper continues behind the
// image, while other handwriting keeps the narrower, quieter rhythm.
const behindArtSpans = new Map([
  ['movement', 2],
  ['gorbunov-fabrika-road', 2],
  ['anima', 3]
])
const wideMarginFragments = [
  CATALOG_INK_STORIES[0][2], CATALOG_INK_STORIES[6][0],
  CATALOG_INK_STORIES[1][1], CATALOG_INK_STORIES[4][1],
  CATALOG_INK_STORIES[2][0], CATALOG_INK_STORIES[5][1]
]

// These apertures never create tracks. Ordinary notes use vacant cells; a
// selected run may continue under its own image, not another artwork or note.
export function findCatalogInkColumns(works, trackCount) {
  if (!works.length) return []
  const artCells = Array.from({ length: trackCount + 1 }, () => new Map())
  const inkCells = Array.from({ length: trackCount + 1 }, () => new Set())
  const artStarts = new Map(works.map(work => [work.column, work]))
  const visit = (column, row, span, rows, inCell) => {
    for (let x = column; x < column + span; x += 1) {
      for (let y = row; y < row + rows; y += 1) inCell(x, y)
    }
  }
  for (const work of works) {
    visit(work.column, work.row, work.span, work.rows, (x, y) => artCells[x].set(y, work.id))
  }

  const backgrounds = []
  const room = (column, row, span, rows, behind) => {
    if (column < 1 || column + span - 1 > trackCount || row + rows - 1 > lastArtRow) return false
    for (let x = column; x < column + span; x += 1) {
      for (let y = row; y < row + rows; y += 1) {
        if (inkCells[x].has(y) || (artCells[x].has(y) && artCells[x].get(y) !== behind)) return false
      }
    }
    return true
  }
  const reserve = (column, row, span, rows, details = {}) => {
    if (!room(column, row, span, rows, details.behind)) return false
    backgrounds.push({ column, row, span, rows, ...details })
    visit(column, row, span, rows, (x, y) => inkCells[x].add(y))
    return true
  }

  let story = 0
  for (let column = 1; column <= trackCount; column += 1) {
    if (!room(column, firstArtRow, 1, 4)) continue
    const storyIndex = story++ % CATALOG_INK_STORIES.length
    const foreground = artStarts.get(column + 1)
    const behindSpan = behindArtSpans.get(foreground?.id)
    // Start in an empty lane and continue into the photo area, keeping the
    // artwork's bottom row free for its caption and price.
    if (behindSpan && reserve(column, foreground.row, Math.min(1 + foreground.span, behindSpan),
      foreground.rows - 1, { storyIndex, behind: foreground.id })) continue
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
  return columns.map(({ column, row, span, rows, storyIndex, band, bandCompanion, gapColumn, behind, margin: small }) => {
    const wide = span > 1
    const marginNotes = wide ? wideMarginFragments : CATALOG_INK_MARGINS
    const fragments = small ? [marginNotes[margin++ % marginNotes.length]] : CATALOG_INK_STORIES[storyIndex]
    const alignment = small || band || behind ? 'center' : ['start', 'end', 'center', 'start'][storyIndex % 4]
    const className = ['catalog-ink-column', small && 'catalog-ink-column--margin',
      wide && 'catalog-ink-column--wide', behind && 'catalog-ink-column--behind', band && 'catalog-ink-column--band',
      bandCompanion && 'catalog-ink-column--band-companion'].filter(Boolean).join(' ')
    return <div key={column + ':' + row} className={className} data-ink-alignment={alignment} data-ink-behind={behind}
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
