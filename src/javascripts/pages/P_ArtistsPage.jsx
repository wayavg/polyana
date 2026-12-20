import React, { useRef, useState } from 'react'
import { Link } from 'react-router'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import { ARTIST_CATALOGUE } from '../data/artistCatalogue.js'
import { ARTISTS } from '../data/artists.js'
import { paths } from '../router/paths.js'

function ArtistWork({ work, artist, revealed, onReveal, onDismiss }) {
  const pointer = useRef('')
  const accessibleName = `${artist.name} — «${work.title}»`
  const activate = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    // WebKit can label the click synthesized from a real touch as a mouse click.
    const kind = pointer.current || event.nativeEvent.pointerType
    pointer.current = ''
    const touch = kind === 'touch' || kind === 'pen'
    const keyboard = event.detail === 0 && !touch
    const tap = touch || (!keyboard && !kind && window.matchMedia('(hover: none) and (pointer: coarse)').matches)
    if (!tap || revealed) return
    event.preventDefault()
    onReveal(work.id)
  }
  const contents = <>
    <span className="artists-hero__image-frame">
      <img src={work.image} alt="" draggable="false" />
    </span>
    <span className="artists-hero__name">{artist.name}</span>
  </>
  const events = {
    className: 'artists-hero__control',
    onPointerDown: event => { pointer.current = event.pointerType },
    onPointerCancel: () => { pointer.current = '' },
    onClick: activate,
    onKeyDown: event => { if (event.key === 'Escape' && revealed) onDismiss() }
  }
  return <figure className={'artists-hero__work artists-hero__work--' + work.id} data-revealed={revealed}>
    <Link {...events} to={paths.artist(artist.id)} aria-label={`${accessibleName}, страница художника`}>{contents}</Link>
  </figure>
}

export default function P_ArtistsPage() {
  const [revealed, setRevealed] = useState(null)
  return <T_ExhibitionLayout mobileFooter horizontal wheelAcrossLayout title="Художники" className="folio--artists">
    <section className="artists-hero spatial-grid" aria-labelledby="artists-title">
      <div className="home-notes artists-hero__note-layer" aria-hidden="true">
        <p className="artists-hero__note" data-mobile-edge="right">Каждый художник приходит со своим материалом, опытом и способом видеть. Встречаясь, эти практики не становятся одинаковыми.</p>
        <p className="artists-hero__mobile-note" data-note-voice="secondary" style={{ top: '36%' }}>за каждой работой остаётся свой способ видеть.</p>
        <p className="artists-hero__mobile-note" data-mobile-edge="right" style={{ top: '69%' }}>свой почерк не стирать.</p>
      </div>
      <h1 id="artists-title" className="artists-hero__heading">художники</h1>
      {ARTIST_CATALOGUE.map(work => {
        const artist = ARTISTS.find(item => item.id === work.artistId)
        return artist && <ArtistWork key={work.id} work={work} artist={artist} revealed={revealed === work.id}
          onReveal={setRevealed} onDismiss={() => setRevealed(null)} />
      })}
    </section>
  </T_ExhibitionLayout>
}
