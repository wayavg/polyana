import React from 'react'
import { useParams } from 'react-router'
import { PROGRAMME } from '../data/programme.js'
import { getEventEdition } from '../data/eventEditions.js'
import T_EventEdition from '../templates/T_EventEdition.jsx'
import P_NotFoundPage from './P_NotFoundPage.jsx'

export default function P_EventPage() {
  const { slug } = useParams()
  const exhibition = PROGRAMME.find(event => event.id === slug)
  if (!exhibition) return <P_NotFoundPage />
  return <T_EventEdition key={exhibition.id} edition={getEventEdition(exhibition)} />
}
