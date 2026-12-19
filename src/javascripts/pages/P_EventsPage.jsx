import React, { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import T_ExhibitionLayout, { Intro } from '../templates/T_ExhibitionLayout.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import O_ExhibitionArchive from '../organisms/O_ExhibitionArchive.jsx'
import { ARTISTS } from '../data/artists.js'
import { PROGRAMME, EVENT_STATES, programmeLabel } from '../data/programme.js'
import '../../stylesheets/events-layout.css'

const featured = ['current', 'upcoming'].flatMap(state => PROGRAMME.filter(event => event.state === state))
const archive = PROGRAMME.filter(event => event.state === 'past')

export default function P_EventsPage() {
  const location = useLocation()
  const requested = new URLSearchParams(location.search).get('status')
  const destinations = useRef({})
  const previousAnchor = useRef(false)

  useEffect(() => {
    // Older menu links and bookmarks used filters. Land on the matching
    // section instead, keeping the whole programme in the same catalogue.
    const target = Object.hasOwn(EVENT_STATES, requested) && destinations.current[requested]
    const fromAnchor = previousAnchor.current
    previousAnchor.current = Boolean(target)
    if (!target && !fromAnchor) return
    const frame = requestAnimationFrame(() => {
      if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' })
      else window.scrollTo({ top: 0, behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [requested, location.key])

  return <T_ExhibitionLayout title="События" className="folio--events" showTopline={false}>
    <Intro title={<>выставки<br/>и проекты</>} lead="От персональных выставок до встреч и совместных проектов. Здесь то, что происходит на Поляне.">
      <span className="folio-small">Проектов: {PROGRAMME.length}</span>
    </Intro>
    {featured.map(event => <section key={event.id} ref={el => { destinations.current[event.state] = el }}
      aria-label={EVENT_STATES[event.state]} className={'folio-leaf event-leaf event-leaf--' + event.state}>
      <M_EventCard event={event} artist={ARTISTS.find(artist => artist.id === event.artistId)} statusLabel={programmeLabel(event)} />
    </section>)}
    {archive.length > 0 && <O_ExhibitionArchive events={archive} sectionRef={el => { destinations.current.past = el }} />}
  </T_ExhibitionLayout>
}
