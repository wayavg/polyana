import React from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import exitPictogram from '../../assets/images/cta-exit.svg'
import { paths } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function M_EventCard({ event, artist, className = '', statusLabel = event.statusLabel }) {
  return (
    <article className={['event-card', className].filter(Boolean).join(' ')}>
      {event.image && (
        <img className="event-card__image" src={event.image}
          alt={event.imageAlt || event.title} />
      )}
      <div className="event-card__schedule">
        <A_Typography system="v2" variant="body">
          {formatRussianText(event.dates)}
        </A_Typography>
        {statusLabel && (
          <ul className="event-card__status">
            <A_Typography system="v2" variant="body" as="li">{statusLabel}</A_Typography>
          </ul>
        )}
      </div>
      <div className="event-card__info">
        <div className="event-card__content">
          <div className="event-card__heading">
            <A_Typography system="v2" variant="accent-caption" tone="ink" as="p">
              {event.type}
            </A_Typography>
            <A_Typography system="v2" variant="h3" tone="ink">
              <Link to={paths.event(event.id)} className="event-card__link">
                <span className="event-card__title">{event.title}</span>
                <span className="event-card__exit" aria-hidden="true">
                  <img src={exitPictogram} alt="" width={82} height={42} />
                </span>
              </Link>
            </A_Typography>
          </div>
          <div className="event-card__details">
            {event.description && (
              <A_Typography system="v2" variant="body" lang="ru">
                {formatRussianText(event.description)}
              </A_Typography>
            )}
            <div className="event-card__credits">
              {artist && (
                <A_Typography system="v2" variant="body">
                  — художник <Link to={paths.artist(artist.id)}>{artist.name}</Link>
                </A_Typography>
              )}
              {event.curator && (
                <A_Typography system="v2" variant="body">— куратор {event.curator}</A_Typography>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
