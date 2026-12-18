import React from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import A_PriceButton from '../atoms/A_PriceButton.jsx'
import { formatRuble } from './M_PriceDisplay.jsx'
import { paths } from '../router/paths.js'

// Figma 686:3416 — shared caption with default and hover states.
// The parent chooses the card's position in the spatial grid.
export default function M_ArtworkCard({ artwork, className = '', artworkHref, onPurchase }) {
  const price = artwork.priceLabel || (Number.isFinite(artwork.price) ? formatRuble(artwork.price) : 'По запросу')
  const image = artwork.image ? (
    <img className="artwork-card__image" src={artwork.image} alt={artwork.title} />
  ) : (
    <div className="artwork-card__image artwork-card__placeholder" role="img"
      aria-label="Изображение произведения пока не подключено">
      Изображение произведения
    </div>
  )
  const author = (
    <A_Typography system="v2" variant="artwork-author" as="span" tone="ink">
      {artwork.artist}
    </A_Typography>
  )

  return (
    <figure className={['artwork-card', className].filter(Boolean).join(' ')}>
      {artworkHref ? <Link className="artwork-card__image-link" to={artworkHref}>{image}</Link> : image}
      <figcaption className="artwork-card__caption">
        <div className="artwork-card__info">
          {artwork.artistId ? (
            <Link className="artwork-card__author" to={paths.artist(artwork.artistId)}>{author}</Link>
          ) : author}
          <div className="artwork-card__details">
            <div className="artwork-card__title-row">
              <A_Typography system="v2" variant="artwork-title" as="span">
                {artworkHref ? <Link to={artworkHref}>{artwork.title}</Link> : artwork.title}
              </A_Typography>
              <A_Typography system="v2" variant="body-small" as="span">{artwork.year}</A_Typography>
            </div>
            {artwork.medium && <A_Typography system="v2" variant="body-small">{artwork.medium}</A_Typography>}
          </div>
        </div>
        {onPurchase && (
          <div className="artwork-card__price">
            <A_PriceButton aria-label={price + ' — запросить приобретение работы «' + artwork.title + '»'}
              onClick={() => onPurchase(artwork)}>
              {price}
            </A_PriceButton>
          </div>
        )}
      </figcaption>
    </figure>
  )
}
