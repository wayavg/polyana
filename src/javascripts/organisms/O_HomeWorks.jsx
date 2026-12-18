import React, { useCallback, useState } from 'react'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_PurchaseDialog from './O_PurchaseDialog.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'

// Explicit editorial grid slots from the approved composition.
const GROUPS = {
  first: [
    { id: 'movement', intro: true, slots: [['poliana-movement', 'right-wide-top']] },
    { id: 'ded', slots: [['poliana-for-d-s', 'second-middle']], link: true }
  ],
  last: [
    { id: 'pair', slots: [['poliana-vase', 'left-bottom'], ['poliana-perspective', 'right-wide-top']] },
    { id: 'distance', slots: [['poliana-distance', 'center-wide-bottom']] }
  ]
}
export default function O_HomeWorks({ group = 'first' }) {
  const [selectedArtwork, setSelectedArtwork] = useState(null)
  const closeDialog = useCallback(() => setSelectedArtwork(null), [])
  return (GROUPS[group] || []).map(({ id, intro, slots, link }) => (
    <T_HorizontalLayout key={id} as="section" className={'home-works-screen home-works-screen--' + id}>
      {intro && (
        <header className="home-works__intro">
          <A_Typography system="v2" variant="h2" tone="ink">посмотрите работы поближе</A_Typography>
          <A_Typography system="v2" variant="button" as={Link} to={paths.works} tone="ink"
            className="home-works__link">перейти ко всем работам <A_WalkingPictogram /></A_Typography>
        </header>
      )}
      {link && <A_Typography system="v2" variant="button" as={Link} to={paths.works}
        tone="ink" className="home-works__catalog-link home-works__link">перейти ко всем работам <A_WalkingPictogram /></A_Typography>}
      {slots.map(([slug, position]) => {
        const artwork = ARTWORKS.find(work => work.slug === slug && work.image)
        return artwork && <M_ArtworkCard key={slug} artwork={artwork} artworkHref={paths.artwork(artwork.id)}
          onPurchase={setSelectedArtwork} className={'home-works__card home-works__slot home-works__slot--' + position} />
      })}
      {selectedArtwork && slots.some(([slug]) => slug === selectedArtwork.slug) &&
        <O_PurchaseDialog artwork={selectedArtwork} isOpen onClose={closeDialog} />}
    </T_HorizontalLayout>
  ))
}
