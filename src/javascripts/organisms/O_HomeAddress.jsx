import React from 'react'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { SPACE } from '../data/space.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function O_HomeAddress() {
  const artwork = ARTWORKS.find(work => work.slug === 'poliana-vase-left')
  return (
    <T_HorizontalLayout as="section" className="home-address-screen">
      <div className="home-address__intro">
        <A_Typography system="v2" variant="h2" tone="ink">
          адрес пространства
        </A_Typography>
        <div className="home-address__details">
          <address className="home-address__location">
            <A_Typography system="v2" variant="body">
              {SPACE.city},<br />
              {formatRussianText(SPACE.address)}
            </A_Typography>
          </address>
          <A_Typography system="v2" variant="body">
            {formatRussianText(SPACE.hours)}
          </A_Typography>
          <A_EditorialLink href={SPACE.mapsUrl} target="_blank" rel="noopener noreferrer">
            открыть на картах
          </A_EditorialLink>
        </div>
      </div>
      {artwork && <M_ArtworkCard artwork={artwork} artworkHref={paths.artwork(artwork.id)}
        showPrice className="home-address__artwork home-works__card" />}
    </T_HorizontalLayout>
  )
}
