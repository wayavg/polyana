import React, { useCallback, useState } from 'react'
import { Link } from 'react-router'
import A_CTAButton from '../atoms/A_CTAButton.jsx'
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
        <M_ArtworkCard artwork={artwork} />
        <section className="catalog-artwork-detail__metadata">
          {!artwork.catalogOnly && <A_CTAButton onClick={() => setSelectedArtwork(artwork)}>уточнить приобретение</A_CTAButton>}
          {artwork.isDemo && <p className="type-v2 type-v2--body-small">Предварительные сведения о работе</p>}
          {artwork.dimensions && <p className="type-v2 type-v2--body">Размер: {artwork.isDemo ? '≈ ' : ''}{artwork.dimensions}</p>}
          {artwork.description && <p className="type-v2 type-v2--body">{artwork.description}</p>}
          {artwork.availability && <p className="type-v2 type-v2--body-small">{artwork.availability}</p>}
        </section>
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
                showPrice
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
