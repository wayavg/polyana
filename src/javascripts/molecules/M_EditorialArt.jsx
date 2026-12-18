import React from 'react'
import M_ArtworkCard from './M_ArtworkCard.jsx'
import { paths } from '../router/paths.js'
import { IndexNumber } from '../templates/T_ExhibitionLayout.jsx'
export default function M_EditorialArt({ artwork, index = 0, total = 1, onPurchase, inRail = true, style }) {
  return <div className={(inRail ? 'folio-leaf ' : '') + 'folio-art folio-art--' + (index % 3)} style={style}>
    <IndexNumber index={index + 1} total={total} />
    <M_ArtworkCard artwork={artwork} artworkHref={paths.artwork(artwork.id)} onPurchase={onPurchase} />
  </div>
}
