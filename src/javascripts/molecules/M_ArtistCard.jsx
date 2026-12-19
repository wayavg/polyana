import React from 'react'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import { paths } from '../router/paths.js'
import { formatArtistDescription } from '../utils/formatRussianText.js'

export function ArtistPractices({ practices = [], className = '' }) {
  if (!practices.length) return null
  return (
    <ul className={['artist-card__practices', className].filter(Boolean).join(' ')} aria-label="Художественные практики">
      {practices.map(practice => (
        <A_Typography key={practice} system="v2" variant="body-small" as="li">
          {practice}
        </A_Typography>
      ))}
    </ul>
  )
}

// Text block from the horizontal layout. The adjacent artwork is a separate grid item.
export default function M_ArtistCard({ artist, className = '', headingAs = 'h3' }) {
  return (
    <article className={['artist-card', className].filter(Boolean).join(' ')}>
      <A_Typography system="v2" variant="h3" as={headingAs} tone="ink" className="artist-card__name">
        {artist.name}
      </A_Typography>
      {artist.description && (
        <A_Typography system="v2" variant="body" className="artist-card__description artist-description" lang="ru">
          {formatArtistDescription(artist.description)}
        </A_Typography>
      )}
      <div className="artist-card__footer">
        <ArtistPractices practices={artist.practices} />
        <A_Typography system="v2" variant="button" as={Link} to={paths.artist(artist.id)}
          tone="ink" className="artist-card__link" aria-label={'Перейти к художнику: ' + artist.name}>
          перейти <A_WalkingPictogram />
        </A_Typography>
      </div>
    </article>
  )
}
