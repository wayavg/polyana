import React from 'react'
import { Link } from 'react-router'

export default function P_HomePage() {
  return (
    <main>
      <h1>Поляна</h1>
      <p>Главная страница</p>
      <Link to="/works/light">Смотреть Light</Link>
    </main>
  )
}
