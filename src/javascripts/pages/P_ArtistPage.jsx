import React from 'react'
import { Link, useParams } from 'react-router'
import T_ExhibitionLayout, { SectionName, Signpost } from '../templates/T_ExhibitionLayout.jsx'
import M_EditorialArt from '../molecules/M_EditorialArt.jsx'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { PROGRAMME } from '../data/programme.js'
import { paths } from '../router/paths.js'
import { formatArtistDescription } from '../utils/formatRussianText.js'
import { artistFeature } from './P_ArtistsPage.jsx'
import P_NotFoundPage from './P_NotFoundPage.jsx'
export default function P_ArtistPage() {
  const { slug } = useParams()
  const artist = ARTISTS.find(a => a.id === slug)
  if (!artist) return <P_NotFoundPage />
  const featured = artistFeature(slug)
  const works = ARTWORKS.filter(w => w.artistId === slug)
  const events = PROGRAMME.filter(e => e.artistId === slug || e.participantIds?.includes(slug))
  return <T_ExhibitionLayout title={artist.name} section="Художники">
    <header className="doc-hero">
      <div className="doc-hero__type"><SectionName>Художники Поляны</SectionName><h1 className="proper-name">{artist.name}</h1>
        <p className="doc-lead artist-description" lang="ru">{formatArtistDescription(artist.description)}</p><p className="folio-small">{artist.practices.join(' · ')}</p>
        <Signpost to={paths.artists}>Все художники</Signpost></div>
      {featured && <figure className="doc-hero__image"><Link to={paths.artwork(featured.id)}><img src={featured.image} alt={featured.title}/></Link>
        <figcaption>{featured.title} · {featured.year}</figcaption></figure>}
    </header>
    <section className="doc-section"><div className="doc-label"><SectionName>01 / произведения</SectionName><h2>работы художника</h2></div>
      <div className="doc-art-grid">{works.map((w,i) => <M_EditorialArt key={w.id} artwork={w} index={i} total={works.length} inRail={false} />)}</div></section>
    {events.length > 0 && <section className="doc-section"><div className="doc-label"><SectionName>02 / встречи</SectionName><h2>выставки и проекты</h2></div>
      <div className="doc-list">{events.map(e => <Link key={e.id} to={paths.event(e.id)}>{e.title}<span>{e.dates} ↗</span></Link>)}</div></section>}
    <nav className="doc-end"><Signpost to={paths.artists}>К художникам</Signpost><Signpost to={paths.works}>Все работы</Signpost></nav>
  </T_ExhibitionLayout>
}
