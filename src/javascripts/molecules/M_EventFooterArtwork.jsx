import React from 'react'
import M_ArtworkCard from './M_ArtworkCard.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import '../../stylesheets/event-footer-artwork.css'

// The programme keeps the work from Anna Goncharova's home screen by default.
export default function M_EventFooterArtwork({ artworkId = 'the-room' }) {
  const work = ARTWORKS.find(artwork => artwork.id === artworkId)
  if (!work?.image) return null

  return (
    <div className="event-footer-artwork">
      <M_ArtworkCard artwork={work} artworkHref={paths.artwork(work.id)}
        className="home-artists__work" showPrice />
    </div>
  )
}
