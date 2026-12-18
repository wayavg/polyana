import React, { useCallback, useState } from 'react'
import { Link } from 'react-router'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { paths } from '../router/paths.js'

// A work without an associated exhibition uses the catalogue preview rather
// than the NON-PLACES editorial layout, which is specific to that exhibition.
export default function P_CatalogArtworkPage({ artwork, relatedArtworks }) {
  const [selectedArtwork, setSelectedArtwork] = useState(null)
  const closeDialog = useCallback(() => setSelectedArtwork(null), [])

  return (
    <T_DefaultLayout title={artwork.title}>
      <Link to={paths.works}>Все работы</Link>
      <div className="catalog-artwork-detail">
        <M_ArtworkCard artwork={artwork} onPurchase={setSelectedArtwork} />
      </div>
      {relatedArtworks.length > 0 && (
        <section>
          <h2>Другие работы художника</h2>
          <div className="artworks-grid">
            {relatedArtworks.map((item) => (
              <M_ArtworkCard
                key={item.slug}
                artwork={item}
                artworkHref={paths.artwork(item.id)}
                onPurchase={setSelectedArtwork}
              />
            ))}
          </div>
        </section>
      )}
      <O_PurchaseDialog
        artwork={selectedArtwork}
        isOpen={Boolean(selectedArtwork)}
        onClose={closeDialog}
      />
    </T_DefaultLayout>
  )
}
