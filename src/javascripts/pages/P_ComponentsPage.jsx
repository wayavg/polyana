import React from 'react'
import { Link } from 'react-router'
import M_ArtistCard from '../molecules/M_ArtistCard.jsx'
import { ARTISTS } from '../data/artists.js'

export default function P_ComponentsPage() {
  const order = ['ilya-shalashov', 'polina-uvarova', 'anna-goncharova']
  const artists = order.map(id => ARTISTS.find(artist => artist.id === id)).filter(Boolean)
  return (
    <main className="spatial-grid components-preview">
      <header className="components-preview__header">
        <Link to="/">← Главная</Link>
        <Link to="/typography">Типографика</Link>
        <Link to="/grid">Сетка</Link>
        <h1>Компоненты / M_ArtistCard</h1>
      </header>
      {artists.map(artist => <M_ArtistCard key={artist.id} artist={artist} headingAs="h2" />)}
    </main>
  )
}
