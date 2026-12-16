import React from 'react'
import { Link } from 'react-router'
import useInfiniteScroll from '../hooks/useInfiniteScroll.js'

const SCREENS = 14
const COLUMNS = SCREENS * 4

export default function P_GridPage() {
  const { viewportRef, stripRef } = useInfiniteScroll()

  return (
    <main className="grid-preview">
      <div className="grid-preview__viewport" ref={viewportRef} tabIndex={0}
        role="region" aria-label="Горизонтальная сетка, используйте стрелки или прокрутку"
        style={{ '--grid-screens': SCREENS, '--grid-columns-total': COLUMNS }}>
        {[-1, 0, 1].map((copy) => (
          <div className="spatial-grid grid-preview__strip" key={copy} ref={copy === 0 ? stripRef : undefined} aria-hidden="true">
            {Array.from({ length: 4 }, (_, row) =>
              Array.from({ length: COLUMNS }, (_, col) => (
                <div className="grid-preview__cell" key={row * COLUMNS + col}
                  style={{ gridRow: row + 1, gridColumn: col + 1 }}>
                  <span>{String(col + 1).padStart(2, '0')} / {row + 1}</span>
                </div>
              ))
            )}
          </div>
        ))}
      </div>
      <aside className="grid-preview__toolbar">
        <Link to="/">← Главная</Link>
        <span>4 × 4 · 14 экранов · свободный скролл</span>
      </aside>
    </main>
  )
}
