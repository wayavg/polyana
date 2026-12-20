import React from 'react'
import { Link } from 'react-router'
import { paths } from '../router/paths.js'

// The racks can repeat as the archive grows. Their contents and reading
// order come from programme.js, not from a second list of exhibition IDs.
const bays = [2, 1, 1, 2, 1]
const cases = ['parcel', 'flat', 'upright', 'transit', 'folio', 'drawer', 'frame']

function UpStamp() {
  return <svg className="archive-crate__stamp" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none">
    <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M7.5 16V4.5M4.5 7.5l3-3 3 3M16.5 16V4.5m-3 3 3-3 3 3M4 20h16" />
    </g>
  </svg>
}

function ArchiveCrate({ event, shape, showCovers }) {
  // A missing file must leave the complete, usable paper crate underneath.
  const source = showCovers && (event.archiveCover || event.image)
  const [failedSource, setFailedSource] = React.useState(null)
  const hasCover = source && failedSource !== source
  return <Link className={'archive-crate archive-crate--' + shape + (hasCover ? ' archive-crate--illustrated' : '')} to={paths.event(event.id)}
    aria-label={'Открыть выставку «' + event.title + '»'}>
    {hasCover && <img className="archive-crate__cover" src={source} alt=""
      style={event.archiveFocalPoint ? { objectPosition: event.archiveFocalPoint } : undefined}
      loading="lazy" decoding="async" draggable={false} onError={() => setFailedSource(source)} />}
    <span className="archive-crate__tape" aria-hidden="true" />
    <span className="archive-crate__handle" aria-hidden="true" />
    <UpStamp />
    <span className="archive-crate__label">
      <span className="archive-crate__title">{event.title}</span>
      <span className="archive-crate__dates">{event.dates}</span>
    </span>
  </Link>
}

// A curated shelf keeps each case variant from the full catalogue. Choosing
// fewer events should not turn, for example, a framed crate into a parcel.
export function ExhibitionArchiveRacks({ events, heading, visibleEventIds, appearance = 'plain' }) {
  const racks = []
  for (let cursor = 0; cursor < events.length;) {
    const rack = []
    for (const capacity of bays) {
      const start = cursor
      const group = events.slice(start, start + capacity)
      if (!group.length) break
      cursor += group.length
      const crates = group.map((event, i) => (!visibleEventIds || visibleEventIds.has(event.id))
        ? <ArchiveCrate key={event.id} event={event} shape={cases[(start + i) % cases.length]} showCovers={appearance === 'covers'} />
        : null
      ).filter(Boolean)
      if (crates.length) rack.push(<div className="event-archive__bay" key={group[0].id}>{crates}</div>)
    }
    if (rack.length) racks.push(rack)
  }
  return racks.map((rack, index) => <div className="event-archive__rack" key={index}>
    {index === 0 && heading}
    <div className="event-archive__shelf" data-appearance={appearance}>{rack}</div>
  </div>)
}

export default function O_ExhibitionArchive({ events, sectionRef }) {
  const heading = <h2 id="event-archive-title" className="event-archive__heading" tabIndex={-1}>
    <span>склад</span>{' '}<span>прошедших выставок</span>
  </h2>
  return <section id="events-stock" className="event-archive" aria-labelledby="event-archive-title" ref={sectionRef}>
    <ExhibitionArchiveRacks events={events} heading={heading} appearance="covers" />
  </section>
}
