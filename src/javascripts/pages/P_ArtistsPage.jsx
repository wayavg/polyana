import React from 'react'
import { Link } from 'react-router'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'
import { ARTISTS } from '../data/artists.js'
import { paths } from '../router/paths.js'

export default function P_ArtistsPage() {
  return (
    <T_DefaultLayout title="Художники">
      <ul>
        {ARTISTS.map((artist) => (
          <li key={artist.id}><Link to={paths.artist(artist.id)}>{artist.name}</Link></li>
        ))}
      </ul>
    </T_DefaultLayout>
  )
}
