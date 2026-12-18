import React, { useCallback, useState } from 'react'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import M_ArtistCard from '../molecules/M_ArtistCard.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_PurchaseDialog from './O_PurchaseDialog.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'

// The editorial grid uses one or two tracks according to image proportions.
// An artwork belongs to its author's block; leave a full track free between
// the artwork and unrelated content on at least one side.
// The catalogue supplies the current image, caption and price for each slug.
const SCREENS = [
  { id: 'ilya-shalashov', slug: 'poliana-ilya-portfolio', layout: 'panorama' },
  { id: 'polina-uvarova', slug: 'poliana-vase', layout: 'portrait' },
  { id: 'anna-goncharova', slug: 'poliana-the-room', layout: 'square', neighbour: 'poliana-circles' }
]

function findFeaturedArtwork(id, slug) {
  const works = ARTWORKS.filter(work => work.artistId === id && work.image)
  return works.find(work => work.slug === slug) || works[0]
}

export default function O_HomeArtists() {
  const [selectedArtwork, setSelectedArtwork] = useState(null)
  const closeDialog = useCallback(() => setSelectedArtwork(null), [])

  return SCREENS.map(({ id, slug, layout, neighbour }, index) => {
    const artist = ARTISTS.find(item => item.id === id)
    if (!artist) return null
    const artwork = findFeaturedArtwork(id, slug)
    const adjacentArtwork = ARTWORKS.find(work => work.slug === neighbour && work.image)
    const featured = (
      <>
        <M_ArtistCard artist={artist} className="home-artists__card" />
        {artwork && (
          <M_ArtworkCard artwork={artwork} artworkHref={paths.artwork(artwork.id)}
            className={'home-artists__work home-artists__work--' + layout}
            onPurchase={setSelectedArtwork} />
        )}
      </>
    )
    return (
      <T_HorizontalLayout key={id} as="section" className={'home-artist-screen home-artist-screen--' + (index + 1)}>
        {index === 0 && (
          <header className="home-artists__intro">
            <A_Typography system="v2" variant="h2" tone="ink">Художники</A_Typography>
            <A_Typography system="v2" variant="body">
              {formatRussianText('У каждого свой способ работать с образом и материалом')}
            </A_Typography>
            <A_Typography system="v2" variant="button" as={Link} to={paths.artists} tone="ink"
              className="home-artists__link">перейти ко всем <A_WalkingPictogram /></A_Typography>
          </header>
        )}
        {layout === 'panorama' ? (
          <div className="home-artists__author-group">{featured}</div>
        ) : featured}
        {adjacentArtwork && (
          <M_ArtworkCard artwork={adjacentArtwork} artworkHref={paths.artwork(adjacentArtwork.id)}
            className="home-artists__work home-artists__work--neighbour"
            onPurchase={setSelectedArtwork} />
        )}
        {selectedArtwork && (selectedArtwork === artwork || selectedArtwork === adjacentArtwork) && (
          <O_PurchaseDialog artwork={selectedArtwork} isOpen onClose={closeDialog} />
        )}
      </T_HorizontalLayout>
    )
  })
}
