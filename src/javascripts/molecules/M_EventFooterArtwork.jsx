import React, { useCallback, useState } from 'react'
import M_ArtworkCard from './M_ArtworkCard.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import '../../stylesheets/event-footer-artwork.css'

// The same artwork and card variant as Anna Goncharova's home screen.
const work = ARTWORKS.find(artwork => artwork.id === 'the-room')

export default function M_EventFooterArtwork() {
  const [selectedArtwork, setSelectedArtwork] = useState(null)
  const closeDialog = useCallback(() => setSelectedArtwork(null), [])
  if (!work?.image) return null

  return <>
    <div className="event-footer-artwork">
      <M_ArtworkCard artwork={work} artworkHref={paths.artwork(work.id)}
        className="home-artists__work" onPurchase={setSelectedArtwork} />
    </div>
    {selectedArtwork && <O_PurchaseDialog artwork={selectedArtwork} isOpen onClose={closeDialog} />}
  </>
}
