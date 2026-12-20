import React from 'react'
import M_ArtworkCard from './M_ArtworkCard.jsx'
import transitionOriginal from '../../assets/images/transition.png'
import transition448 from '../../assets/images/home-previews/transition-448.webp'
import transition817 from '../../assets/images/home-previews/transition-817.webp'

// Source pixel dimensions reserve each work's actual ratio while the browser
// defers offscreen cards. An unmapped replacement keeps the eager fallback.
const sourceSizes = {
  transition: [817, 1143], 'vase-left': [522, 698], movement: [917, 662],
  'for-d-s': [910, 1275], vase: [1124, 1499], perspective: [892, 714],
  distance: [1078, 784], 'ilya-portfolio': [2553, 1064],
  'the-room': [729, 683], circles: [620, 768]
}

export default function M_HomeArtwork({ priority = false, className = 'home-artwork', artwork, ...props }) {
  const size = sourceSizes[artwork.id]
  const mobileSrcSet = priority && artwork.id === 'transition' && artwork.image === transitionOriginal
    ? `${transition448} 448w, ${transition817} 817w`
    : undefined
  return <M_ArtworkCard {...props} artwork={artwork} className={className}
    imageProps={{
      width: size?.[0], height: size?.[1],
      loading: priority || !size ? 'eager' : 'lazy',
      fetchPriority: priority ? 'high' : undefined
    }}
    mobileSrcSet={mobileSrcSet} />
}
