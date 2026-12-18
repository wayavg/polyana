import React from 'react'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { EVENTS } from '../data/events.js'
import { ARTISTS } from '../data/artists.js'
import { paths } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function O_HomeEvents({ eventId = 'non-places', showIntro = true }) {
  const event = EVENTS.find(item => item.id === eventId)
  if (!event) return null
  const artist = ARTISTS.find(item => item.id === event.artistId)

  return (
    <T_HorizontalLayout as="section" className={"home-event-screen" + (showIntro ? "" : " home-event-screen--encore")}>
      {showIntro && <header className="home-events__intro">
        <A_Typography system="v2" variant="h2" tone="ink">выставки и проекты</A_Typography>
        <div className="home-events__copy">
          <A_Typography system="v2" variant="body">
            {formatRussianText('Мы делаем выставки, показываем кино и встречаемся на разных площадках.')}
          </A_Typography>
          <A_Typography system="v2" variant="button" as={Link} to={paths.events}
            tone="ink" className="home-events__link">перейти ко всем проектам <A_WalkingPictogram /></A_Typography>
        </div>
      </header>}
      <M_EventCard event={event} artist={artist} className="home-events__card"
        statusLabel={event.prototypeStatusLabel} />
    </T_HorizontalLayout>
  )
}
