import React, { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import T_ExhibitionLayout, { Intro } from '../templates/T_ExhibitionLayout.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import O_ExhibitionArchive from '../organisms/O_ExhibitionArchive.jsx'
import { ARTISTS } from '../data/artists.js'
import { PROGRAMME, EVENT_STATES, programmeLabel } from '../data/programme.js'

const featured = ['current', 'upcoming'].flatMap(state => PROGRAMME.filter(event => event.state === state))
const archive = PROGRAMME.filter(event => event.state === 'past')

export default function P_EventsPage() {
  const [params] = useSearchParams()
  const requested = params.get('status')
  const destinations = useRef({})

  useEffect(() => {
    // Older menu links and bookmarks used filters. Land on the matching
    // section instead, keeping the whole programme in the same catalogue.
    const target = Object.hasOwn(EVENT_STATES, requested) && destinations.current[requested]
    if (!target) return
    const frame = requestAnimationFrame(() => {
      if (window.matchMedia('(max-width: 700px)').matches) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' })
      } else {
        const rail = target.closest('.folio-rail')
        if (rail) rail.scrollLeft += target.getBoundingClientRect().left - rail.getBoundingClientRect().left
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [requested])

  return <T_ExhibitionLayout horizontal wheelAcrossLayout title="События" className="folio--events" showTopline={false}>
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
