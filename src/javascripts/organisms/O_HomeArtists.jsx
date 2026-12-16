import React from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import M_ArtistCard from '../molecules/M_ArtistCard.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { ARTISTS } from '../data/artists.js'
import { paths } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'

const ORDER = ['ilya-shalashov', 'polina-uvarova', 'anna-goncharova']

export default function O_HomeArtists() {
  return ORDER.map((id, index) => {
    const artist = ARTISTS.find(item => item.id === id)
    if (!artist) return null
    return (
      <T_HorizontalLayout key={id} as="section" className={'home-artist-screen home-artist-screen--' + (index + 1)}>
        {index === 0 && (
          <header className="home-artists__intro">
            <A_Typography system="v2" variant="h2" tone="ink">Художники</A_Typography>
            <A_Typography system="v2" variant="body">
              {formatRussianText('У каждого свой способ работать с образом и материалом')}
            </A_Typography>
            <A_Typography system="v2" variant="button" as={Link} to={paths.artists} tone="ink"
              className="home-artists__link">перейти ко всем →</A_Typography>
          </header>
        )}
        <M_ArtistCard artist={artist} className="home-artists__card" />
      </T_HorizontalLayout>
    )
  })
}
