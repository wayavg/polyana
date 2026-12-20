import React from 'react'
import A_CTAButton from '../atoms/A_CTAButton.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import M_HomeArtwork from '../molecules/M_HomeArtwork.jsx'
import { paths } from '../router/paths.js'
import { ARTWORKS } from '../data/artworks.js'

const HERO_ARTWORK = ARTWORKS.find((artwork) => artwork.slug === 'poliana-transition') || ARTWORKS[0]

export default function O_HomeHero() {
  return (
    <>
      <section className="home-hero__intro" aria-labelledby="home-hero-title">
        <A_Typography system="v2" variant="h1" tone="ink" id="home-hero-title" tabIndex={-1}>
          на поляне много<br />голосов
        </A_Typography>
        <div className="home-hero__copy">
          <A_Typography system="v2" variant="body">
            создаём работы, собираем выставки<br />и встречаемся вокруг искусства
          </A_Typography>
          <div className="home-hero__labels">
            <A_Typography system="v2" variant="accent-caption" tone="ink">независимое объединение художников</A_Typography>
          </div>
        </div>
        <A_CTAButton variant="accent" className="home-hero__purchase" to={paths.works}>
          приобрести работу
        </A_CTAButton>
      </section>
      <p className="home-hero__city-sign">Санкт-Петербург</p>
      {HERO_ARTWORK && (
        <M_HomeArtwork
          artwork={HERO_ARTWORK}
          priority
          artworkHref={paths.artwork(HERO_ARTWORK.id)}
          showPrice
        />
      )}

    </>
  )
}
