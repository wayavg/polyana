import React, { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import A_StairScroll from '../atoms/A_StairScroll.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import M_EventFooterArtwork from '../molecules/M_EventFooterArtwork.jsx'
import O_EventInk from '../organisms/O_EventInk.jsx'
import O_ExhibitionArchive from '../organisms/O_ExhibitionArchive.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import { ARTISTS } from '../data/artists.js'
import { PROGRAMME, EVENT_STATES, programmeLabel } from '../data/programme.js'
import '../../stylesheets/events-layout.css'
import '../../stylesheets/events-stock.css'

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

  function enterStock() {
    const target = destinations.current.past
    if (!target) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.querySelector('h2')?.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' })
  }

  return <T_ExhibitionLayout title="События" className="folio--events" showTopline={false} catalogHandwriting footer={<O_HomeFooter feature={<M_EventFooterArtwork />} />}>
    <O_EventInk />
    <header className="folio-intro"><h1>выставки<br/>и проекты</h1></header>
    {featured.map(event => <section key={event.id} ref={el => { destinations.current[event.state] = el }}
      aria-label={EVENT_STATES[event.state]} className={'folio-leaf event-leaf event-leaf--' + event.state}>
      <M_EventCard headingAs="h2" event={event} artist={ARTISTS.find(artist => artist.id === event.artistId)} statusLabel={programmeLabel(event)} />
    </section>)}
    {archive.length > 0 && <>
      <div className="event-stock-cue">
        <A_StairScroll onClick={enterStock} label="Спуститься на склад" controls="events-stock" />
      </div>
      <O_ExhibitionArchive events={archive} sectionRef={el => { destinations.current.past = el }} />
    </>}
  </T_ExhibitionLayout>
}
