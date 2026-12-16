import React from 'react'
import { Link } from 'react-router'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'

export default function P_ArtworksPage() {
  return (
    <T_DefaultLayout title="Работы">
      <ul>
        {ARTWORKS.map((artwork) => (
          <li key={artwork.id}>
            <Link to={paths.artwork(artwork.id)}>{artwork.title}</Link>
            {' — '}
            <Link to={paths.artist(artwork.artistId)}>{artwork.artist}</Link>
          </li>
        ))}
      </ul>
    </T_DefaultLayout>
  )
}
