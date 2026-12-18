import React from 'react'
import { Link } from 'react-router'
import T_ExhibitionLayout, { Intro, IndexNumber } from '../templates/T_ExhibitionLayout.jsx'
import M_ArtistCard from '../molecules/M_ArtistCard.jsx'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
export const artistFeature = id => ARTWORKS.find(w => w.id === ({ 'anna-goncharova':'the-room', 'ilya-shalashov':'transition', 'polina-uvarova':'vase-left' })[id]) || ARTWORKS.find(w => w.artistId === id)
export default function P_ArtistsPage() {
  return <T_ExhibitionLayout horizontal title="Художники">
    <Intro kicker="Участники объединения" title="художники" lead="У каждого свой способ работать с образом и материалом. Познакомьтесь с художниками через их произведения." />
    {ARTISTS.map((artist, i) => {
      const work = artistFeature(artist.id)
      return <section className={'folio-leaf artist-leaf artist-leaf--'+(i%2)} key={artist.id}>
        <IndexNumber index={i+1} total={ARTISTS.length} />
        {work && <Link className="artist-leaf__picture" to={paths.artist(artist.id)} aria-label={'Страница художника: ' + artist.name}>
          <img src={work.image} alt={work.title + ', ' + work.artist} /><span>{work.title} · {work.year}</span></Link>}
        <M_ArtistCard artist={artist} headingAs="h2" />
      </section>
    })}
  </T_ExhibitionLayout>
}
