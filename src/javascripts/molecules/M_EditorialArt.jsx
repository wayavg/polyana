import React, { useLayoutEffect, useRef } from 'react'
import M_ArtworkCard from './M_ArtworkCard.jsx'
import { CatalogHandwriting } from './M_HomeNotes.jsx'
import { paths } from '../router/paths.js'
import { IndexNumber } from '../templates/T_ExhibitionLayout.jsx'
export default function M_EditorialArt({ artwork, index = 0, total = 1, onPurchase, inRail = true, style, captionFollowsImage = false, catalogNote }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (!captionFollowsImage) return
    const work = ref.current
    const frame = work.querySelector('.artwork-card')
    const image = frame.querySelector('.artwork-card__image')
    const info = frame.querySelector('.artwork-card__info')
    const price = frame.querySelector('.artwork-card__price')
    const measure = () => {
      const bounds = frame.getBoundingClientRect()
      const offset = image.getBoundingClientRect().left - bounds.left
      const neighbor = work.nextElementSibling?.getBoundingClientRect()
      // Keep the original text flow. On unusually tight screens the caption
      // can use the gutter, but stays clear of the neighboring artwork.
      const textLimit = neighbor ? neighbor.left - 8 : bounds.right
      const fit = (part, limit) => Math.max(0, Math.min(offset, limit - bounds.left - part.getBoundingClientRect().width))
      work.style.setProperty('--catalog-info-offset', `${fit(info, textLimit)}px`)
      if (price) work.style.setProperty('--catalog-price-offset', `${fit(price, bounds.right)}px`)
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const part of [frame, image, info, price]) if (part) observer.observe(part)
    return () => {
      observer.disconnect()
      work.style.removeProperty('--catalog-info-offset')
      work.style.removeProperty('--catalog-price-offset')
    }
  }, [captionFollowsImage, artwork.image])

  return <div ref={ref} className={(inRail ? 'folio-leaf ' : '') + 'folio-art folio-art--' + (index % 3)} style={style}>
    {catalogNote && <CatalogHandwriting note={catalogNote} />}
    <IndexNumber index={index + 1} total={total} />
    <M_ArtworkCard artwork={artwork} artworkHref={paths.artwork(artwork.id)} onPurchase={onPurchase} />
  </div>
}
