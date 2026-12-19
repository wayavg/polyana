import React from 'react'
import { Link, useParams } from 'react-router'
import T_ExhibitionLayout, { Intro, Signpost, SectionName } from '../templates/T_ExhibitionLayout.jsx'
import M_EditorialArt from '../molecules/M_EditorialArt.jsx'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { PROGRAMME, programmeLabel } from '../data/programme.js'
import { paths } from '../router/paths.js'
import P_NotFoundPage from './P_NotFoundPage.jsx'
export default function P_EventPage() {
  const {slug} = useParams()
  const e = PROGRAMME.find(p => p.id === slug)
  if (!e) return <P_NotFoundPage />
  const artist = ARTISTS.find(a => a.id === e.artistId)
  const works = ARTWORKS.filter(w => w.eventId === slug)
  const people = [e.artistId, ...(e.participantIds || [])].map(id => ARTISTS.find(a => a.id === id)).filter(Boolean)
  const index = PROGRAMME.indexOf(e)
  const next = PROGRAMME[(index+1)%PROGRAMME.length]
  return <T_ExhibitionLayout horizontal title={e.title} section="События" resetKey={e.id}>
    <Intro kicker={e.type} title={e.title} lead={e.description}><p className="folio-small">{programmeLabel(e)}<br/>{e.dates}</p>
      <Signpost to={paths.events}>все события</Signpost></Intro>
    {e.image && <figure className="folio-leaf event-image"><img src={e.image} alt={e.imageAlt || e.title}/><figcaption>{e.title} · вид экспозиции</figcaption></figure>}
    <section className="folio-leaf dossier-leaf"><SectionName>О проекте</SectionName>
      <h2>{slug==='non-places' ? 'между местами' : 'о выставке'}</h2>
      {slug==='non-places' && <p>Анна Гончарова обращается к пространствам перехода. В живописи, инсталляции и видеоарте привычная архитектура превращается в место неопределённости.</p>}
      <dl className="folio-facts"><div><dt>Формат</dt><dd>{e.type}</dd></div><div><dt>Даты</dt><dd>{e.dates}</dd></div>
        {(artist || e.artistName) && <div><dt>Участники</dt><dd>{artist ? <Link to={paths.artist(artist.id)}>{artist.name}</Link> : e.artistName}</dd></div>}
        {e.curator && <div><dt>Куратор</dt><dd>{e.curator}</dd></div>}</dl>
      {people.filter(a=>a!==artist).map(a => <Signpost key={a.id} to={paths.artist(a.id)}>{a.name}</Signpost>)}
    </section>
    {works.map((w,i) => <M_EditorialArt key={w.id} artwork={w} index={i} total={works.length}/>)}
    <section className="folio-leaf dossier-leaf dossier-leaf--end"><SectionName>Дальше по программе</SectionName><h2>{next.title}</h2>
      <p>{next.type} · {next.dates}</p><Signpost to={paths.event(next.id)}>к проекту</Signpost><Signpost to={paths.events}>вся программа</Signpost></section>
  </T_ExhibitionLayout>
}
