import React from 'react'
import { Link, useParams } from 'react-router'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'
import P_NotFoundPage from './P_NotFoundPage.jsx'
import { EVENTS } from '../data/events.js'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'

export default function P_EventPage() {
  const { slug } = useParams()
  const event = EVENTS.find((item) => item.id === slug)
  if (!event) return <P_NotFoundPage />
  const artist = ARTISTS.find((item) => item.id === event.artistId)
  const artworks = ARTWORKS.filter((item) => item.eventId === slug)

  return (
    <T_DefaultLayout title={event.title}>
      <Link to={paths.events}>Все события</Link>
      <p>{event.dates}</p>
      {artist && <Link to={paths.artist(artist.id)}>{artist.name}</Link>}
      {!artist && event.artistName && <p>Художник — {event.artistName}</p>}
      {event.description && <p>{event.description}</p>}
      <p>Куратор — {event.curator}</p>
      <h2>Произведения</h2>
      <ul>{artworks.map((item) => (
        <li key={item.id}><Link to={paths.artwork(item.id)}>{item.title}</Link></li>
      ))}</ul>
    </T_DefaultLayout>
  )
}
