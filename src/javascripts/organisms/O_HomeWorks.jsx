import React, { useCallback, useState } from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_PurchaseDialog from './O_PurchaseDialog.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'

// Editorial order is independent of the catalogue's display order.
// The actual photograph determines whether the card spans one or two tracks.
const GROUPS = {
  first: [
    { slug: 'poliana-movement', side: 'right', top: true },
    { slug: 'poliana-for-d-s', side: 'left', top: false },
    { slug: 'poliana-distance', side: 'right', top: false }
  ],
  last: [
    { slug: 'poliana-light', side: 'right', top: true },
    { slug: 'poliana-vase-left', side: 'left', top: false },
    { slug: 'poliana-perspective', side: 'right', top: false }
  ]
}

function WorkPlacement({ artwork, side, top, onPurchase }) {
  const [wide, setWide] = useState(false)
  const measure = event => {
    const img = event.target
    if (img.tagName === 'IMG' && img.naturalHeight) {
      setWide(img.naturalWidth / img.naturalHeight >= 1.25)
    }
  }
  return (
    <div className={['home-works__placement', 'home-works__placement--' + side,
      wide ? 'home-works__placement--wide' : '', top ? 'home-works__placement--top' : ''].filter(Boolean).join(' ')}
      onLoadCapture={measure}>
      <M_ArtworkCard artwork={artwork} artworkHref={paths.artwork(artwork.id)}
        onPurchase={onPurchase} className="home-works__card" />
    </div>
  )
}

export default function O_HomeWorks({ group = 'first' }) {
  const [selectedArtwork, setSelectedArtwork] = useState(null)
  const closeDialog = useCallback(() => setSelectedArtwork(null), [])
  const screens = (GROUPS[group] || []).map(slot => ({
    ...slot, artwork: ARTWORKS.find(work => work.slug === slot.slug && work.image)
  })).filter(slot => slot.artwork)
  return screens.map(({ artwork, slug, side, top }, index) => (
    <T_HorizontalLayout key={slug} as="section" className="home-works-screen">
      {index === 0 && (
        <header className="home-works__intro">
          <A_Typography system="v2" variant="h2" tone="ink">
            {group === 'first' ? 'предлагаем посмотреть ещё' : 'ещё немного искусства'}
          </A_Typography>
          <A_Typography system="v2" variant="button" as={Link} to={paths.works} tone="ink"
            className="home-works__link">смотреть все работы →</A_Typography>
        </header>
      )}
      <WorkPlacement artwork={artwork} side={side} top={top} onPurchase={setSelectedArtwork} />
      {selectedArtwork?.id === artwork.id && (
        <O_PurchaseDialog artwork={selectedArtwork} isOpen onClose={closeDialog} />
      )}
    </T_HorizontalLayout>
  ))
}
