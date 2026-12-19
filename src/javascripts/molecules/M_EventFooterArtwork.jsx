import React, { useCallback, useState } from 'react'
import M_ArtworkCard from './M_ArtworkCard.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import '../../stylesheets/event-footer-artwork.css'

// The programme keeps the work from Anna Goncharova's home screen by default.
export default function M_EventFooterArtwork({ artworkId = 'the-room' }) {
  const work = ARTWORKS.find(artwork => artwork.id === artworkId)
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
