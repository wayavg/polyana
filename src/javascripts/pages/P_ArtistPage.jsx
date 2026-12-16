import React from 'react'
import { Link, useParams } from 'react-router'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'
import P_NotFoundPage from './P_NotFoundPage.jsx'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { EVENTS } from '../data/events.js'
import { paths } from '../router/paths.js'

export default function P_ArtistPage() {
  const { slug } = useParams()
  const artist = ARTISTS.find((item) => item.id === slug)
  if (!artist) return <P_NotFoundPage />
  const artworks = ARTWORKS.filter((item) => item.artistId === slug)
  const events = EVENTS.filter((item) => item.artistId === slug)

  return (
    <T_DefaultLayout title={artist.name}>
      <Link to={paths.artists}>Все художники</Link>
      <h2>Работы</h2>
      {artworks.length ? (
        <ul>{artworks.map((item) => (
          <li key={item.id}><Link to={paths.artwork(item.id)}>{item.title}</Link></li>
        ))}</ul>
      ) : <p>Работы пока не добавлены.</p>}
      <h2>События</h2>
      {events.length ? (
        <ul>{events.map((item) => (
          <li key={item.id}><Link to={paths.event(item.id)}>{item.title}</Link></li>
        ))}</ul>
      ) : <p>События пока не добавлены.</p>}
    </T_DefaultLayout>
  )
}
