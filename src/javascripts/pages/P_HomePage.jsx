import React from 'react'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import O_HomeHero from '../organisms/O_HomeHero.jsx'
import O_Menu from '../organisms/O_Menu.jsx'
import O_HomeArtists from '../organisms/O_HomeArtists.jsx'
import O_HomeEvents from '../organisms/O_HomeEvents.jsx'
import useHomeLoop from '../hooks/useHomeLoop.js'

export default function P_HomePage() {
  const scrollRef = useHomeLoop()
  return (
    <main className="home-scroll" ref={scrollRef} tabIndex={0} aria-label="Горизонтальная композиция Поляны">
      <T_HorizontalLayout as="section" className="home-hero">
        <O_Menu />
        <O_HomeHero />
      </T_HorizontalLayout>
      <O_HomeEvents />
      <O_HomeArtists />
    </main>
  )
}
