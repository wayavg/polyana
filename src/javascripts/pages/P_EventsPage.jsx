import React from 'react'
import { Link } from 'react-router'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'
import { EVENTS } from '../data/events.js'
import { paths } from '../router/paths.js'

export default function P_EventsPage() {
  return (
    <T_DefaultLayout title="События">
      <ul>{EVENTS.map((event) => (
        <li key={event.id}><Link to={paths.event(event.id)}>{event.title}</Link> — {event.dates}</li>
      ))}</ul>
    </T_DefaultLayout>
  )
}
