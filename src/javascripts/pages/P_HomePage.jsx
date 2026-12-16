import React from 'react'
import { Link } from 'react-router'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import O_HomeHero from '../organisms/O_HomeHero.jsx'

export default function P_HomePage() {
  return (
    <T_HorizontalLayout className="home-hero">
      <O_HomeHero />
      <nav className="home-preview-links" aria-label="Технические страницы">
        <Link to="/grid">Сетка</Link>
        <Link to="/typography">Типографика</Link>
      </nav>
    </T_HorizontalLayout>
  )
}
