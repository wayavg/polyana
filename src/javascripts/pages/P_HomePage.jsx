import React, { useState } from 'react'
import { Link } from 'react-router'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import O_HomeHero from '../organisms/O_HomeHero.jsx'
import O_Menu from '../organisms/O_Menu.jsx'
import O_HomeArtists from '../organisms/O_HomeArtists.jsx'
import O_HomeEvents from '../organisms/O_HomeEvents.jsx'
import useHorizontalWheel from '../hooks/useHorizontalWheel.js'

export default function P_HomePage() {
  const [showGrid, setShowGrid] = useState(false)
  const scrollRef = useHorizontalWheel()
  return (
    <main className="home-scroll" ref={scrollRef} tabIndex={0} aria-label="Горизонтальная композиция Поляны">
    <T_HorizontalLayout as="section" className="home-hero">
      <O_Menu />
      <O_HomeHero />
      {showGrid && (
        <div className="home-grid-overlay" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => <span key={i} />)}
        </div>
      )}
      <nav className="home-preview-links" aria-label="Технические страницы">
        <button type="button" aria-pressed={showGrid} onClick={() => setShowGrid(!showGrid)}>{showGrid ? "Скрыть сетку" : "Показать сетку"}</button>
        <Link to="/grid">Тест скролла</Link>
        <Link to="/typography">Типографика</Link>
        <Link to="/components">Компоненты</Link>
      </nav>
    </T_HorizontalLayout>
    <O_HomeEvents />
    <O_HomeArtists />
    </main>
  )
}
