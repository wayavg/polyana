import React from 'react'
import { Link } from 'react-router'
import { paths, SECTION_LINKS } from '../router/paths.js'

export default function T_DefaultLayout({ title, children }) {
  return (
    <main className="routing-preview">
      <nav aria-label="Основные разделы">
        <Link to={paths.home}>Поляна</Link>
        {SECTION_LINKS.map(({ to, title }) => (
          <Link key={to} to={to}>{title}</Link>
        ))}
      </nav>
      <h1>{title}</h1>
      {children}
    </main>
  )
}
