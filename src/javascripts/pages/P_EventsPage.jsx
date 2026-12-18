import React, { useLayoutEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import T_ExhibitionLayout, { Intro } from '../templates/T_ExhibitionLayout.jsx'
import { CatalogChipGroup, SwipeChips, revealCatalogChipOnFocus } from '../molecules/M_FilterChipGroups.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import { ARTISTS } from '../data/artists.js'
import { PROGRAMME, EVENT_STATES, programmeLabel } from '../data/programme.js'
import { paths } from '../router/paths.js'

const statusItems = Object.keys(EVENT_STATES)
const formatStatus = key => EVENT_STATES[key]
const firstResult = toolbar => toolbar?.closest('.folio--events')?.querySelector('.event-leaf')

export default function P_EventsPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('status')
  const state = Object.hasOwn(EVENT_STATES, requested) ? requested : ''
  const shown = PROGRAMME.filter(event => !state || event.state === state)
  const mobileToolbar = useRef(null)
  const returnToResults = useRef(false)

  const changeStatus = next => {
    if ((requested || '') === next) return
    const toolbar = mobileToolbar.current
    const leading = firstResult(toolbar)
    returnToResults.current = !!(toolbar?.getClientRects().length && leading &&
      leading.getBoundingClientRect().top < toolbar.getBoundingClientRect().bottom - 12)
    const updated = new URLSearchParams(params)
    if (next) updated.set('status', next)
    else updated.delete('status')
    setParams(updated, { replace: true })
  }

  useLayoutEffect(() => {
    if (!returnToResults.current) return
    returnToResults.current = false
    const toolbar = mobileToolbar.current
    const leading = firstResult(toolbar)
    if (!leading) return
    // From deep in the archive, show the new first card below the fixed row.
    const offset = leading.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom - 16
    window.scrollTo(0, Math.max(0, window.scrollY + offset))
  }, [requested])

  const filter = { label: 'Статус события', allLabel: 'Все', items: statusItems, value: state,
    onChange: changeStatus, format: formatStatus }
  const toolbar = <>
    <div className="catalog-toolbar" onFocus={revealCatalogChipOnFocus}>
      <div className="catalog-filters-desktop"><CatalogChipGroup {...filter} /></div>
    </div>
    <div ref={mobileToolbar} className="mobile-catalog-filters"><SwipeChips {...filter} /></div>
  </>

  return <T_ExhibitionLayout horizontal wheelAcrossLayout title="События" className="folio--events" resetKey={state}
    showTopline={false} toolbar={toolbar}>
    <Intro title={<>выставки<br/>и проекты</>} lead="От персональных выставок до встреч и совместных проектов. Здесь то, что происходит на Поляне.">
      <span className="folio-small" role="status">Проектов: {shown.length}</span>
    </Intro>
    {shown.map(event => <section key={event.id} className={'folio-leaf event-leaf event-leaf--'+event.state}>
      {event.image ? <M_EventCard event={event} artist={ARTISTS.find(artist => artist.id === event.artistId)} statusLabel={programmeLabel(event)} />
        : <Link className="type-poster" to={paths.event(event.id)}><span className="poster-meta">{EVENT_STATES[event.state]} / {event.type}</span>
          <h2>{event.title}</h2><span className="poster-base">{event.dates}<span aria-hidden="true">↗</span></span></Link>}
    </section>)}
  </T_ExhibitionLayout>
}
