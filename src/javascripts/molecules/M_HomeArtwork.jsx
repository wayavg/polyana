import React from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import { paths } from '../router/paths.js'

export default function M_HomeArtwork({ artwork }) {
  return (
    <figure className="home-artwork">
      {artwork.image ? (
        <img className="home-artwork__image" src={artwork.image} alt={artwork.title} />
      ) : (
        <div className="home-artwork__image home-artwork__placeholder" role="img"
          aria-label="Изображение произведения пока не подключено">
          Изображение произведения
        </div>
      )}
      <figcaption className="home-artwork__caption">
        <Link className="home-artwork__author" to={paths.artist(artwork.artistId)}>{artwork.artist}</Link>
        <div className="home-artwork__details">
          <A_Typography system="v2" variant="body-small" as="span" className="home-artwork__title">{artwork.title}</A_Typography>
          <A_Typography system="v2" variant="body-small" as="span">{artwork.year}</A_Typography>
        </div>
        <A_Typography system="v2" variant="body-small">{artwork.medium}</A_Typography>
        <span className="home-artwork__price">
          <A_Typography system="v2" variant="body-small" as="span" tone="inverse">{artwork.priceLabel}</A_Typography>
        </span>
      </figcaption>
    </figure>
  )
}
