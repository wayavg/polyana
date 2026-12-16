import React from 'react'
import { Link } from 'react-router'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'
import { paths } from '../router/paths.js'

export default function P_HomePage() {
  return (
    <T_DefaultLayout title="Поляна">
      <p>Главная страница — технический прототип.</p>
      <Link to={paths.artwork('light')}>Смотреть Light</Link>
    </T_DefaultLayout>
  )
}
