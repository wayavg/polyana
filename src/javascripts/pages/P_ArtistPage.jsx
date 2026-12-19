import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import { ArtistPractices } from '../molecules/M_ArtistCard.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import M_EventFooterArtwork from '../molecules/M_EventFooterArtwork.jsx'
import { ExhibitionArchiveRacks } from '../organisms/O_ExhibitionArchive.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTISTS } from '../data/artists.js'
import { getArtistPortfolioCover } from '../data/artistCatalogue.js'
import { ARTWORKS } from '../data/artworks.js'
import { ABOUT_TEAM } from '../data/about.js'
import { PROGRAMME, programmeLabel } from '../data/programme.js'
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

function ReadingLink(props) {
  return <A_EditorialLink className="artist-edition__link" {...props} />
}

// Editorial notes based on the profile and project history, not quotes.
const NOTES = {
  hero: ['у каждого материала свой почерк.', 'цвет, фактура и линия меняют то, как мы видим привычную форму.'],
  profile: ['в мастерской всё начинается с наблюдения.', 'стоит поменять материал или размер, и прежний замысел выглядит иначе.'],
  works: ['если смотреть на работы рядом, начинают замечаться повторы и различия.', 'потом можно вернуться к первой и увидеть то, что ускользнуло.'],
  connection: ['у общей выставки много почерков.', 'работы встречаются в одном пространстве, не становясь похожими друг на друга.']
}
const ILYA_NOTES = {
  hero: ['природная форма не повторяется буквально.', 'в металле можно передать не только её очертания, но и то, как она складывается.'],
  profile: ['у замысла и у материала свои условия.', 'в ковке часть формы задаёт художник, часть подсказывает металл. в графике ту же форму можно рассмотреть уже через линию.'],
  works: ['от симметрии ранних объектов к «зёрнам».', 'рядом эти работы позволяют заметить, как один и тот же интерес к природным формам даёт разные результаты.'],
  connection: ['сначала общая выставка в мастерской на биржевой линии.', 'потом новое пространство и новые работы. так история «поляны» продолжается в том, что художники сюда приносят.']
}

function Marginalia({ words, place = 'left' }) {
  return <div aria-hidden="true" className={'home-notes artist-ink artist-ink--' + place}>
    <p>{words.map(word => <span key={word}>{word}</span>)}</p>
  </div>
}

function ArtistCv({ groups }) {
  if (!groups?.length) return null
  return <section className="artist-grid artist-edition__cv" aria-label="CV">
    <Heading>cv</Heading>
    <div className="artist-edition__cv-columns">
      {groups.map(group => <div key={group.title}>
        <Heading level="h3">{group.title}</Heading>
        <dl className="artist-edition__cv-entries">
          {group.entries.map(({ date, text }) => <div key={date + text}>
            <A_Typography as="dt" system="v2" variant="body-small">{date}</A_Typography>
            <A_Typography as="dd" system="v2" variant="body">{formatArtistDescription(text)}</A_Typography>
          </div>)}
        </dl>
      </div>)}
    </div>
  </section>
}

function WorksSpread({ works, onSelect, note }) {
  if (!works.length) return null
  return <section className="artist-grid artist-edition__works">
    <Heading>избранные работы</Heading>
    <div className="artist-edition__plates">
      {works.map(work => <M_ArtworkCard key={work.id} artwork={work} artworkHref={paths.artwork(work.id)}
        onPurchase={onSelect} className={work.id === 'ilya-portfolio' ? 'artist-edition__plate--grains' : undefined} />)}
    </div>
    <Marginalia words={note} place="centre" />
  </section>
}

const ARCHIVE_EVENTS = PROGRAMME.filter(event => event.state === 'past')

function ProjectsSpread({ events }) {
  if (!events.length) return null
  if (events.length > 1) {
    // Preserve each archived exhibition's original crate shape on the shelf.
    // Append any current/upcoming artist events last so archive shapes stay fixed.
    const racks = [...ARCHIVE_EVENTS, ...events.filter(event => event.state !== 'past')]
    const visibleEventIds = new Set(events.map(event => event.id))
    return <section className="artist-grid artist-edition__projects artist-edition__projects--shelf">
      <Heading>выставки и проекты</Heading>
      <div className="artist-edition__archive">
        <ExhibitionArchiveRacks events={racks} visibleEventIds={visibleEventIds} />
      </div>
    </section>
  }
  const [event] = events
  return <section className="artist-grid artist-edition__projects">
    <Heading>выставки и проекты</Heading>
    <ul className="artist-edition__programme">
      <li><M_EventCard event={event} artist={ARTISTS.find(artist => artist.id === event.artistId)}
        statusLabel={programmeLabel(event)} /></li>
    </ul>
  </section>
}

function useOpeningPlateEdge(heroRef, enabled) {
  useLayoutEffect(() => {
    const hero = heroRef.current
    if (!enabled || !hero) return
    const feature = hero.querySelector('.artist-edition__feature--opening')
    if (!feature) return
    const align = () => hero.style.setProperty('--artist-opening-lift',
      (hero.getBoundingClientRect().top - feature.getBoundingClientRect().top) + 'px')
    const image = feature.querySelector('img.artwork-card__image')
    const measureImage = () => {
      if (image?.naturalWidth && image.naturalHeight) {
        feature.style.setProperty('--artist-opening-ratio', String(image.naturalWidth / image.naturalHeight))
      }
    }
    image?.addEventListener('load', measureImage)
    measureImage()
    align()
    const observer = new ResizeObserver(align)
    observer.observe(hero)
    observer.observe(feature)
    observer.observe(hero.querySelector('.artist-edition__masthead'))
    window.addEventListener('resize', align, { passive: true })
    return () => {
      observer.disconnect()
      image?.removeEventListener('load', measureImage)
      feature.style.removeProperty('--artist-opening-ratio')
      window.removeEventListener('resize', align)
      hero.style.removeProperty('--artist-opening-lift')
    }
  }, [enabled, heroRef])
}

// The footer invites a next discovery rather than repeating the artist's own work.
const FOOTER_WORK_BY_ARTIST = {
  'anna-goncharova': 'krasnaya',
  'ilya-shalashov': 'the-room',
  'polina-uvarova': 'gorbunov-fabrika-road',
  'anton-shulgin': 'movement',
  'nikolai-bakulev': 'vase-left',
  'vladimir-gorbunov': 'distance'
}

function ArtistSheet({ artist }) {
  const [selected, setSelected] = useState(null)
  const heroRef = useRef(null)
  const close = useCallback(() => setSelected(null), [])
  const profile = artist.editorial || {}
  const notes = artist.id === 'ilya-shalashov' ? ILYA_NOTES : { ...NOTES, ...profile.notes }
  const team = ABOUT_TEAM.find(person => person.artist === artist.id)
  const works = ARTWORKS.filter(w => w.artistId === artist.id && w.image)
  const featuredWork = works.find(w => w.id === profile.selectedWorkId || w.slug === profile.selectedWorkId)
  const portfolioCover = featuredWork ? null : getArtistPortfolioCover(artist, profile.selectedWorkId)
  const plate = featuredWork || portfolioCover || works[0]
  const selectedWorks = works.filter(w => w !== plate)
  useOpeningPlateEdge(heroRef, Boolean(plate))
  const eventIds = new Set([...(profile.eventIds || []), ...works.map(w => w.eventId).filter(Boolean)])
  const events = PROGRAMME.filter(e => eventIds.has(e.id) || e.artistId === artist.id || e.participantIds?.includes(artist.id))
  const bio = profile.bio || team?.project
  const portrait = profile.portrait || team?.portrait
  const practice = profile.practice || team?.continuation

  return <>
    <T_ExhibitionLayout title={artist.name} section="Художники" className="folio--artist-edition"
      showTopline={false} resetKey={artist.id}
      footer={<O_HomeFooter feature={<M_EventFooterArtwork artworkId={FOOTER_WORK_BY_ARTIST[artist.id]} />} />}>
      <article className="artist-edition" lang="ru" aria-label={artist.name}>
        <header ref={heroRef} className="artist-grid artist-edition__hero">
          <div className="artist-edition__masthead">
            <Heading level="h1" className="artist-edition__name">{artist.name}</Heading>
            {artist.description && <div className="artist-edition__lead"><Copy value={artist.description} /></div>}
            <ArtistPractices practices={artist.practices} className="artist-edition__disciplines" />
          </div>
          {plate && <div className="artist-edition__feature artist-edition__feature--opening">
            <M_ArtworkCard artwork={plate}
              artworkHref={portfolioCover ? undefined : paths.artwork(plate.id)}
              onPurchase={portfolioCover ? undefined : setSelected} />
            {profile.heroCaption && <div className="artist-edition__plate-note"><Copy value={profile.heroCaption} /></div>}
          </div>}
          <Marginalia words={notes.hero} />
        </header>

        {(bio || portrait || practice) && <section className="artist-grid artist-edition__profile">
          {portrait && <figure className="artist-edition__portrait"><img src={portrait} alt={'Портрет: ' + artist.name} loading="lazy" decoding="async" /></figure>}
          {(bio || practice) && <div className="artist-edition__reader">
            {bio && <div><Heading>об авторе</Heading><Copy value={bio} /></div>}
            {practice && <div><Heading>{profile.practiceTitle || 'о практике'}</Heading><Copy value={practice} /></div>}
          </div>}
          <Marginalia words={notes.profile} place="right" />
        </section>}

        <ArtistCv groups={profile.cv} />
        <WorksSpread works={selectedWorks} onSelect={setSelected} note={notes.works} />
        {profile.polyana && <section className="artist-grid artist-edition__connection">
          <Heading>связь с «поляной»</Heading>
          <div className="artist-edition__connection-copy">
            <Copy value={profile.polyana} />
            <ReadingLink to={paths.about}>история поляны</ReadingLink>
          </div>
          <Marginalia words={notes.connection} place="centre" />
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
