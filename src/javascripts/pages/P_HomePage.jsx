import React, { useEffect } from 'react'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import O_HomeHero from '../organisms/O_HomeHero.jsx'
import O_HomeAddress from '../organisms/O_HomeAddress.jsx'
import O_HomeAbout from '../organisms/O_HomeAbout.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_Menu from '../organisms/O_Menu.jsx'
import O_HomeArtists from '../organisms/O_HomeArtists.jsx'
import O_HomeWorks from '../organisms/O_HomeWorks.jsx'
import O_HomeEvents from '../organisms/O_HomeEvents.jsx'
import useHomeLoop from '../hooks/useHomeLoop.js'
import useNoteParallax from '../hooks/useNoteParallax.js'
import { PaperTexture } from '../templates/T_ExhibitionLayout.jsx'
import { HOME_MEDIA } from '../data/homeMedia.js'

export default function P_HomePage() {
  const { ref: scrollRef, returnToHero } = useHomeLoop()
  useNoteParallax(scrollRef)
  useEffect(() => { document.title = 'Поляна — независимое объединение художников' }, [])
  return (
    <>
      <div className="home-fixed-menu spatial-grid">
        <O_Menu returnToHero={returnToHero} />
      </div>
      <main className="home-scroll" ref={scrollRef} tabIndex={0} aria-label="Главная страница Поляны">
        <T_HorizontalLayout as="section" className="home-hero">
          <O_HomeHero />
        </T_HorizontalLayout>
        <O_HomeAddress />
        <O_HomeEvents />
        <O_HomeArtists />
        <O_HomeWorks group="first" />
        <T_HorizontalLayout as="section" className="home-exit-screen">
          {HOME_MEDIA.exitGraphic && <img className="home-exit__graphic" src={HOME_MEDIA.exitGraphic} alt="EXIT" />}
        </T_HorizontalLayout>
        <O_HomeEvents eventId="paradise" showIntro={false} />
        <O_HomeAbout greenPhoto={HOME_MEDIA.greenPhoto} brightPhoto={HOME_MEDIA.brightPhoto} />
        <O_HomeWorks group="last" />
        <O_HomeFooter />
      </main>
      <PaperTexture />
    </>
  )
}
