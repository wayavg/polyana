import React, { useRef, useState } from 'react'
import { Link } from 'react-router'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import anima from '../../assets/images/artists-hero/artist-hero-anima.png'
import circles from '../../assets/images/circles.png'
import tenderAge from '../../assets/images/artists-hero/artist-hero-tender-age.jpg'
import boots from '../../assets/images/artists-hero/artist-hero-boots.png'
import creature from '../../assets/images/artists-hero/artist-hero-creature.png'

// Keep the existing cover selection for the separate artist profiles.
export const artistFeature = id => ARTWORKS.find(w => w.id === ({ 'anna-goncharova':'the-room', 'ilya-shalashov':'transition', 'polina-uvarova':'vase-left' })[id]) || ARTWORKS.find(w => w.artistId === id)

const works = [
  { id: 'anima', artist: 'Илья Шалашов', title: 'АНИМА', image: anima, profile: paths.artist('ilya-shalashov') },
  { id: 'circles', artist: 'Антон Шульгин', title: 'Кружочки', image: circles },
  { id: 'tender-age', artist: 'Полина Уварова', title: 'Нежный возраст', image: tenderAge },
  { id: 'boots', artist: 'Николай Бакулев', title: 'Сапоги-скороходы', image: boots },
  { id: 'creature', artist: 'Владимир Горбунов', title: 'Существо № 1', image: creature }
]

function ArtistWork({ work, revealed, onReveal, onDismiss }) {
  const pointer = useRef('')
  const keyboardReveal = useRef(false)
  const accessibleName = `${work.artist} — «${work.title}»`
  const activate = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    // WebKit can label the click synthesized from a real touch as a mouse click.
    const kind = pointer.current || event.nativeEvent.pointerType
    pointer.current = ''
    const touch = kind === 'touch' || kind === 'pen'
    const keyboard = event.detail === 0 && !touch
    const tap = touch || (!keyboard && !kind && window.matchMedia('(hover: none) and (pointer: coarse)').matches)
    if (work.profile) {
      if (!tap || revealed) return
      event.preventDefault()
      onReveal(work.id)
    } else if (tap || keyboard) {
      keyboardReveal.current = keyboard
      onReveal(revealed ? null : work.id)
    }
  }
  const contents = <>
    <span className="artists-hero__image-frame">
      <img src={work.image} alt="" draggable="false" />
    </span>
    <span className="artists-hero__name">{work.artist}</span>
  </>
  const events = {
    className: 'artists-hero__control',
    onPointerDown: event => { pointer.current = event.pointerType },
    onPointerCancel: () => { pointer.current = '' },
    onClick: activate,
    onBlur: () => {
      if (!keyboardReveal.current) return
      keyboardReveal.current = false
      if (revealed) onDismiss()
    },
    onKeyDown: event => { if (event.key === 'Escape' && revealed) onDismiss() }
  }
  return <figure className={'artists-hero__work artists-hero__work--' + work.id} data-revealed={revealed}>
    {work.profile ? <Link {...events} to={work.profile} aria-label={`${accessibleName}, страница художника`}>{contents}</Link>
      : <button {...events} type="button" aria-label={accessibleName} aria-pressed={revealed}>{contents}</button>}
  </figure>
}

export default function P_ArtistsPage() {
  const [revealed, setRevealed] = useState(null)
  return <T_ExhibitionLayout horizontal wheelAcrossLayout title="Художники" className="folio--artists">
    <section className="artists-hero spatial-grid" aria-labelledby="artists-title">
      <div className="home-notes artists-hero__note-layer" aria-hidden="true">
        <p className="artists-hero__note">Каждый художник приходит со своим материалом, опытом и способом видеть. Встречаясь, эти практики не становятся одинаковыми.</p>
      </div>
      <h1 id="artists-title" className="artists-hero__heading">художники</h1>
      {works.map(work => <ArtistWork key={work.id} work={work} revealed={revealed === work.id}
        onReveal={setRevealed} onDismiss={() => setRevealed(null)} />)}
    </section>
  </T_ExhibitionLayout>
}
