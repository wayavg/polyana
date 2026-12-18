import React from 'react'
import { Link, useSearchParams } from 'react-router'
import T_ExhibitionLayout, { Intro, IndexNumber } from '../templates/T_ExhibitionLayout.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import { ARTISTS } from '../data/artists.js'
import { PROGRAMME, EVENT_STATES, programmeLabel } from '../data/programme.js'
import { paths } from '../router/paths.js'
export default function P_EventsPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('status'), state = Object.hasOwn(EVENT_STATES, requested) ? requested : ''
  const shown = PROGRAMME.filter(e => !state || e.state === state)
  return <T_ExhibitionLayout horizontal title="События" resetKey={state}>
    <Intro kicker="Программа и архив" title={<>выставки<br/>и проекты</>} lead="От персональных выставок до встреч и совместных проектов. Здесь то, что происходит на Поляне.">
      <div className="folio-tabs" aria-label="Статус события">{[['','Все'], ...Object.entries(EVENT_STATES)].map(([key,label]) =>
        <button key={key} type="button" aria-pressed={key === state} onClick={() => setParams(key ? {status:key} : {}, {replace:true})}>{label}</button>)}</div>
      <span className="folio-small" role="status">Проектов: {shown.length}</span>
    </Intro>
    {shown.map((e,i) => <section key={e.id} className={'folio-leaf event-leaf event-leaf--'+e.state}>
      <IndexNumber index={i+1} total={shown.length}/>
      {e.image ? <M_EventCard event={e} artist={ARTISTS.find(a=>a.id===e.artistId)} statusLabel={programmeLabel(e)} />
        : <Link className="type-poster" to={paths.event(e.id)}><span className="poster-meta">{EVENT_STATES[e.state]} / {e.type}</span>
          <h2>{e.title}</h2><span className="poster-base">{e.dates}<span aria-hidden="true">↗</span></span></Link>}
    </section>)}
  </T_ExhibitionLayout>
}
