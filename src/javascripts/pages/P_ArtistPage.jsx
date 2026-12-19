import React, { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { ABOUT_TEAM } from '../data/about.js'
import { PROGRAMME } from '../data/programme.js'
import { paths } from '../router/paths.js'
import { formatArtistDescription } from '../utils/formatRussianText.js'
import P_NotFoundPage from './P_NotFoundPage.jsx'
import '../../stylesheets/artist-edition.css'

function Heading({ children, level = 'h2', className = '' }) {
  return <A_Typography system="v2" variant={level} tone="ink" className={'artist-edition__heading ' + className}>{children}</A_Typography>
}

function Copy({ value }) {
  const paragraphs = Array.isArray(value) ? value : String(value || '').split(/\n+/)
  return paragraphs.filter(Boolean).map((part, index) => <A_Typography key={index} system="v2" variant="body" className="artist-edition__body">{formatArtistDescription(part)}</A_Typography>)
}

function ReadingLink({ to, children }) {
  return <Link to={to} className="artist-edition__link">{children} <A_WalkingPictogram /></Link>
}

function Marginalia({ words, place = 'left' }) {
  // Plain marginalia from the page itself, never a fabricated artist quotation.
  if (!words?.length) return null
  return <div aria-hidden="true" className={'home-notes artist-ink artist-ink--' + place}>
    <p>{words.filter(Boolean).map((word,i) => <span key={i}>{word}</span>)}</p>
  </div>
}

function WorksSpread({ works, onSelect }) {
  if (!works.length) return null
  return <section className="artist-grid artist-edition__works">
    <Heading>избранные работы</Heading>
    <div className="artist-edition__plates">
      {works.map(work => <M_ArtworkCard key={work.id} artwork={work} artworkHref={paths.artwork(work.id)} onPurchase={onSelect} />)}
    </div>
    <Marginalia words={works.slice(0, 3).map(w => w.title)} place="centre" />
  </section>
}

function ProjectsSpread({ events }) {
  if (!events.length) return null
  return <section className="artist-grid artist-edition__projects">
    <Heading>выставки и проекты</Heading>
    <ul className="artist-edition__programme">
      {events.map(e => <li key={e.id}>
        <Link to={paths.event(e.id)}>
          <span className="artist-edition__type">{e.type || 'выставка'}</span>
          <A_Typography system="v2" variant="h3" tone="ink" as="span" className="artist-edition__event-name">{e.title}</A_Typography>
          {e.dates && <span className="artist-edition__date">{e.dates}</span>}
          <span className="artist-edition__see">к выставке <A_WalkingPictogram /></span>
        </Link>
      </li>)}
    </ul>
  </section>
}

function ArtistSheet({ artist }) {
  const [selected, setSelected] = useState(null)
  const close = useCallback(() => setSelected(null), [])
  const profile = artist.editorial || {}
  const team = ABOUT_TEAM.find(person => person.artist === artist.id)
  const works = ARTWORKS.filter(w => w.artistId === artist.id && w.image)
  const plate = works.find(w => w.id === profile.selectedWorkId || w.slug === profile.selectedWorkId) || works[0]
  const selectedWorks = works.filter(w => w !== plate)
  const eventIds = new Set([...(profile.eventIds || []), ...works.map(w => w.eventId).filter(Boolean)])
  const events = PROGRAMME.filter(e => eventIds.has(e.id) || e.artistId === artist.id || e.participantIds?.includes(artist.id))
  const bio = profile.bio || team?.project
  const portrait = profile.portrait || team?.portrait
  const practice = profile.practice || team?.continuation
  const practices = artist.practices || []

  return <>
    <T_ExhibitionLayout title={artist.name} section="Художники" className="folio--artist-edition"
      showTopline={false} resetKey={artist.id} footer={<O_HomeFooter />}>
      <article className="artist-edition" lang="ru" aria-label={artist.name}>
        <header className="artist-grid artist-edition__hero">
          <div className="artist-edition__masthead">
            <Heading level="h1" className="artist-edition__name">{artist.name}</Heading>
            {practices.length > 0 && <p className="artist-edition__disciplines">{practices.join(' · ')}</p>}
            {artist.description && <div className="artist-edition__lead"><Copy value={artist.description} /></div>}
          </div>
          {plate && <div className="artist-edition__feature">
            <M_ArtworkCard artwork={plate} artworkHref={paths.artwork(plate.id)} onPurchase={setSelected} />
            {profile.heroCaption && <div className="artist-edition__plate-note"><Copy value={profile.heroCaption} /></div>}
          </div>}
          <Marginalia words={[...practices, artist.name]} />
        </header>

        {(bio || portrait || practice) && <section className="artist-grid artist-edition__profile">
          {portrait && <figure className="artist-edition__portrait"><img src={portrait} alt={'Портрет: ' + artist.name} loading="lazy" decoding="async" /></figure>}
          <div className="artist-edition__reader">
            {bio && <div><Heading>об авторе</Heading><Copy value={bio} /></div>}
            {practice && <div><Heading>{profile.practiceTitle || 'о практике'}</Heading><Copy value={practice} /></div>}
          </div>
          <Marginalia words={[artist.name, practices.join(', ')]} place="right" />
        </section>}

        <WorksSpread works={selectedWorks} onSelect={setSelected} />
        {profile.polyana && <section className="artist-grid artist-edition__connection">
          <Heading>связь с «поляной»</Heading>
          <div className="artist-edition__connection-copy">
            <Copy value={profile.polyana} />
            <ReadingLink to={paths.about}>история поляны</ReadingLink>
          </div>
          <Marginalia words={['выставка в мастерской', 'история поляны']} place="centre" />
        </section>}
        <ProjectsSpread events={events} />
        <nav className="artist-grid artist-edition__links" aria-label="Дальше по сайту">
          <ReadingLink to={paths.artists}>все художники</ReadingLink>
          <ReadingLink to={paths.works}>все работы</ReadingLink>
        </nav>
      </article>
    </T_ExhibitionLayout>
    <O_PurchaseDialog artwork={selected} isOpen={Boolean(selected)} onClose={close} />
  </>
}

export default function P_ArtistPage() {
  const { slug } = useParams()
  const artist = ARTISTS.find(record => record.id === slug)
  return artist ? <ArtistSheet key={artist.id} artist={artist} /> : <P_NotFoundPage />
}
