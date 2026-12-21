import React from 'react'
import T_ExhibitionLayout from './T_ExhibitionLayout.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import { programmeLabel } from '../data/programme.js'
import formatRussianText from '../utils/formatRussianText.js'
import { paths } from '../router/paths.js'
import '../../stylesheets/event-edition.css'

function Head({ children, level = 'h2', as, className = '' }) {
  return <A_Typography system="v2" variant={level} as={as} tone="ink" className={'event-edition__heading ' + className}>{children}</A_Typography>
}
function Copy({ children, className = '', newspaper = false }) {
  return <A_Typography system="v2" variant="body" lang="ru" justified={newspaper} className={'event-edition__copy ' + className}>{newspaper ? formatRussianText(children) : children}</A_Typography>
}
function Spread({ name, label, index, note, children }) {
  return <section className={'event-edition__spread spatial-grid event-edition__spread--' + name} aria-labelledby={label}>
    {note && <div className="home-notes event-edition__ink" aria-hidden="true">
      <p data-note-voice={index % 2 ? 'secondary' : 'primary'} data-mobile-edge={index % 2 ? 'left' : 'right'}>{note}</p>
    </div>}
    {children}
  </section>
}
function jumpToSpread(event, target) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return
  event.preventDefault()
  const heading = document.getElementById(target)
  if (!heading) return
  const spread = heading.closest('section')
  const rail = heading.closest('.folio-rail')
  heading.focus({ preventScroll: true })
  if (!spread || !rail) return
  if (window.matchMedia('(min-width: 701px)').matches) {
    const offset = spread.getBoundingClientRect().left - rail.getBoundingClientRect().left
    rail.scrollTo({ left: rail.scrollLeft + offset, behavior: 'instant' })
  } else {
    spread.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
}
function Jump({ target, children }) {
  return <A_EditorialLink href={'#' + target} onClick={event => jumpToSpread(event, target)}>{children}</A_EditorialLink>
}
function Title({ id, children }) {
  return <div id={id} className="event-edition__section-title" tabIndex={-1}><Head>{children}</Head></div>
}
function Photo({ src, alt, label, width, height, className = '' }) {
  return <figure className={'event-edition__photo ' + className}>
    <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
    {label && <figcaption>{label}</figcaption>}
  </figure>
}

function Person({ person, className = '' }) {
  return <div className={'event-edition__person ' + className}>
    {person.role && <p className="event-edition__small">{person.role}</p>}
    <Head level="h3">{person.name}</Head>
    {person.copy && <Copy newspaper>{person.copy}</Copy>}
    {person.artistId && <A_EditorialLink to={paths.artist(person.artistId)}>{person.linkLabel || 'к профилю'}</A_EditorialLink>}
  </div>
}

function groups(items, size) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size))
}

export default function T_EventEdition({ edition }) {
  const { event, artist, lead, stages = [], venue, visit, people, essay, works, photos, programme, ink } = edition
  const label = name => event.id + '-' + name
  const hasAbout = Boolean(lead || stages.length)
  const peopleHeading = edition.peopleHeading || 'участники'
  const portraitPair = people.length === 2 && !people[0].portrait && people[1].portrait
  const firstSection = [
    hasAbout && ['about', 'о выставке'],
    people.length && ['people', peopleHeading],
    works.length && ['works', 'избранные произведения'],
    photos.length && ['photos', 'экспозиция'],
    programme.length && ['programme', 'программа']
  ].find(Boolean)
  const showCatalogueLink = edition.showCatalogueLink !== false
  const cataloguePath = event.state === 'past' ? paths.events + '?status=past' : paths.events
  const archived = event.state === 'past'
  const introTitle = venue && visit.length && archived ? 'адрес и открытие'
    : venue || visit.length ? 'посещение' : archived ? 'из архива' : 'о событии'
  const introAside = !venue && !visit.length && !hasAbout ? (people.length ? null : event.dates) : null

  return <T_ExhibitionLayout title={event.title} horizontal wheelAcrossLayout showTopline={false}
    className="folio--event-edition" resetKey={event.id}>
    <Spread name="hero" label={label('title')} index={0} note={ink[0]}>
      <M_EventCard event={event} artist={artist} interactive={Boolean(firstSection)}
        className={'event-edition__hero-card' + (edition.poster ? ' event-edition__hero-card--poster' : '')}
        statusLabel={programmeLabel(event)} headingAs="h1" headingId={label('title')}
        linkLabel={firstSection ? event.title + ': перейти к разделу «' + firstSection[1] + '»' : undefined}
        onClick={firstSection ? e => jumpToSpread(e, label(firstSection[0])) : undefined} />
      <header className="event-edition__intro">
        <Head>{introTitle}</Head>
        {venue && <div className="event-edition__address">
          <Copy>{venue.city && <>{venue.city},<br /></>}{venue.address}</Copy>
          {venue.mapsUrl && <A_EditorialLink href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
            открыть на картах
          </A_EditorialLink>}
        </div>}
        {visit.length > 0 && <dl className="event-edition__visit">
          {visit.map(([date, time, title]) => <div key={title}>
            <dt className="event-edition__small">{title}</dt>
            <dd><Copy>{date}{time && ', ' + time}</Copy></dd>
          </div>)}
        </dl>}
        {introAside && <Copy>{introAside}</Copy>}
        <div className="event-edition__actions">
          {archived && hasAbout && <Jump target={label('about')}>о выставке</Jump>}
          {works.length > 0 && <Jump target={label('works')}>смотреть произведения</Jump>}
          {programme.length > 0 && <Jump target={label('programme')}>к программе</Jump>}
          {showCatalogueLink && firstSection && !works.length && !(archived && hasAbout) && <Jump target={label(firstSection[0])}>{firstSection[1]}</Jump>}
          {archived && photos.length > 0 && firstSection?.[0] !== 'photos' && <Jump target={label('photos')}>экспозиция</Jump>}
          {showCatalogueLink && <A_EditorialLink to={cataloguePath}>{event.state === 'past' ? 'смотреть склад' : 'все выставки'}</A_EditorialLink>}
        </div>
      </header>
    </Spread>

    {hasAbout && <Spread name="about" label={label('about')} index={2} note={ink[2]}>
      <div className="event-edition__about-content">
        <div className={edition.leadContinuation ? "event-edition__about-intro event-edition__about-intro--archive" : "event-edition__about-intro"}>
          <Title id={label('about')}>о выставке</Title>
          {lead && <Copy className="event-edition__lead" newspaper>{lead}</Copy>}
          {edition.leadContinuation && <Copy className="event-edition__lead event-edition__lead--continuation" newspaper>{edition.leadContinuation}</Copy>}
          {edition.archiveLink && !works.length && <div className="event-edition__section-source">
            <A_EditorialLink href={edition.archiveLink} target="_blank" rel="noopener noreferrer">работа в архиве «Поляны»</A_EditorialLink>
          </div>}
        </div>
        {stages.length > 0 && <div className="event-edition__about-stages">
          {stages.map(([title, description]) => <div key={title} className="event-edition__stage">
            <Head level="h3">{title}</Head><Copy newspaper>{description}</Copy>
          </div>)}
        </div>}
      </div>
    </Spread>}

    {portraitPair ? <Spread name="people" label={label('people')} index={4} note={ink[4]}>
      <Title id={label('people')}>{peopleHeading}</Title>
      <Person person={people[0]} className="event-edition__person--artist" />
      <Photo className="event-edition__portrait" src={people[1].portrait} alt={people[1].name}
        width={people[1].portraitSize?.[0]} height={people[1].portraitSize?.[1]} />
      <Person person={people[1]} className="event-edition__person--curator" />
    </Spread> : groups(people, 4).map((group, index) =>
      <Spread key={group[0].name} name="people" label={index === 0 ? label('people') : undefined} index={4 + index} note={index === 0 ? ink[4] : undefined}>
        {index === 0 && <Title id={label('people')}>{peopleHeading}</Title>}
        <div className="event-edition__people-list">
          {group.map(person => <Person key={person.name} person={person} />)}
        </div>
      </Spread>)}

    {essay?.paragraphs?.length > 0 && <Spread name="essay" label={label('essay')} index={5} note={ink[5]}>
      <Title id={label('essay')}>кураторский взгляд</Title>
      <div className="event-edition__essay-text">
        {essay.paragraphs.map(paragraph => <Copy key={paragraph} newspaper>{paragraph}</Copy>)}
        {essay.href && <A_EditorialLink href={essay.href} target="_blank" rel="noopener noreferrer">читать авторский текст</A_EditorialLink>}
      </div>
    </Spread>}

    {groups(works, 2).map((pair, index) =>
      <Spread key={pair[0].id} name={index === 0 ? 'works' : 'works-next'} label={index === 0 ? label('works') : undefined} index={1} note={ink[1]}>
        {index === 0 && <Title id={label('works')}>избранные произведения</Title>}
        {pair.map((work, i) =>
          <M_ArtworkCard key={work.id} className={'event-edition__work event-edition__work--' + (i + (index === 0 ? 1 : 3))}
            artwork={work} artworkHref={work.archiveOnly ? undefined : paths.artwork(work.id)} showPrice={!work.archiveOnly}
            imageProps={work.archiveOnly ? { alt: work.alt, width: work.width, height: work.height,
              loading: 'lazy', decoding: 'async' } : undefined} />)}
      </Spread>)}

    {photos.length > 0 && <Spread name="photos" label={label('photos')} index={3} note={ink[3]}>
      <Title id={label('photos')}>экспозиция</Title>
      {photos.slice(0, 2).map((photo, i) =>
        <Photo key={photo.src} className={i === 0 ? 'event-edition__hall' : 'event-edition__fragment'} {...photo} />)}
    </Spread>}
    {photos.slice(2).map(photo =>
      <Spread key={photo.src} name="photos-next" index={7} note={ink[7]}>
        <Photo className="event-edition__passage" {...photo} />
      </Spread>)}

    {programme.length > 0 && <Spread name="programme" label={label('programme')} index={6} note={ink[6]}>
      <Title id={label('programme')}>программа</Title>
      <ul className="event-edition__programme">
        {programme.map(([date, time, title, detail]) => <li key={date + title}>
          <p>{date}<br /><span className="event-edition__small">{time}</span></p>
          <div><Head level="h3">{title}</Head>{detail && <p className="event-edition__small">{detail}</p>}</div>
        </li>)}
      </ul>
    </Spread>}
    <O_HomeFooter />
  </T_ExhibitionLayout>
}
