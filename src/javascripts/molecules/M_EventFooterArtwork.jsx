import React from 'react'
import { Link } from 'react-router'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'
import '../../stylesheets/event-footer-artwork.css'

// A quiet closing image from the catalogue's featured NON-PLACES exhibition.
const work = ARTWORKS.find(artwork => artwork.id === 'the-room')

export default function M_EventFooterArtwork() {
  if (!work?.image) return null

  return <figure className="event-footer-artwork">
    <Link to={paths.artwork(work.id)} aria-label={'Смотреть работу «' + work.title + '»'}>
      <img src={work.image} width={729} height={683} loading="lazy" decoding="async"
        alt="Тёмные архитектурные формы и световые проёмы на картине" />
    </Link>
    <figcaption>{formatRussianText(work.title + ' · ' + work.artist)}</figcaption>
  </figure>
}
