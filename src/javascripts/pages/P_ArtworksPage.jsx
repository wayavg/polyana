import React, { useCallback, useState } from 'react'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'

export default function P_ArtworksPage() {
  const [selectedArtwork, setSelectedArtwork] = useState(null)
  const closeDialog = useCallback(() => setSelectedArtwork(null), [])

  return (
    <T_DefaultLayout title="Работы">
      <div className="artworks-grid">
        {ARTWORKS.map((artwork) => (
          <M_ArtworkCard
            key={artwork.slug}
            artwork={artwork}
            artworkHref={paths.artwork(artwork.id)}
            onPurchase={setSelectedArtwork}
          />
        ))}
      </div>
      <O_PurchaseDialog
        artwork={selectedArtwork}
        isOpen={Boolean(selectedArtwork)}
        onClose={closeDialog}
      />
    </T_DefaultLayout>
  )
}
