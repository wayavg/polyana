import React, { useEffect, useRef } from 'react'
import { HashRouter, Routes, Route, useLocation, useParams } from 'react-router'
import P_HomePage from '../pages/P_HomePage.jsx'
import P_ArtworksPage from '../pages/P_ArtworksPage.jsx'
import P_ArtworkPage from '../pages/P_ArtworkPage.jsx'
import P_ArtistsPage from '../pages/P_ArtistsPage.jsx'
import P_ArtistPage from '../pages/P_ArtistPage.jsx'
import P_EventsPage from '../pages/P_EventsPage.jsx'
import P_EventPage from '../pages/P_EventPage.jsx'
import P_AboutPage from '../pages/P_AboutPage.jsx'
import P_DataPage from '../pages/P_DataPage.jsx'
import P_TypographyPage from '../pages/P_TypographyPage.jsx'
import P_GridPage from '../pages/P_GridPage.jsx'
import P_ComponentsPage from '../pages/P_ComponentsPage.jsx'
import P_NotFoundPage from '../pages/P_NotFoundPage.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { useRecordPageReturn } from './usePageReturn.js'
import { paths } from './paths.js'
import O_RouteLoader from '../organisms/O_RouteLoader.jsx'

function ArtworkRoute() {
  const { slug } = useParams()
  const artwork = ARTWORKS.find((item) => item.id === slug || item.slug === slug)
  if (!artwork) return <P_NotFoundPage />
  const relatedArtworks = ARTWORKS.filter(
    (item) => item.id !== artwork.id && item.artist === artwork.artist
  )
  return <P_ArtworkPage key={slug} artwork={artwork} relatedArtworks={relatedArtworks} />
}

function RouteEffects() {
  useRecordPageReturn()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function AppRouter() {
  const contentRef = useRef(null)
  return (
    <HashRouter>
      <div className="site-ruling" data-site-ruling aria-hidden="true" />
      <RouteEffects />
      <div ref={contentRef} className="route-content">
        <Routes>
          <Route path="/" element={<P_HomePage />} />
          <Route path="/works" element={<P_ArtworksPage />} />
          <Route path="/works/:slug" element={<ArtworkRoute />} />
          <Route path="/artists" element={<P_ArtistsPage />} />
          <Route path="/artists/:slug" element={<P_ArtistPage />} />
          <Route path="/events" element={<P_EventsPage />} />
          <Route path="/events/:slug" element={<P_EventPage />} />
          <Route path="/about" element={<P_AboutPage />} />
          <Route path={paths.data} element={<P_DataPage />} />
          <Route path="/typography" element={<P_TypographyPage />} />
          <Route path="/grid" element={<P_GridPage />} />
          <Route path="/components" element={<P_ComponentsPage />} />
          <Route path="*" element={<P_NotFoundPage />} />
        </Routes>
      </div>
      <O_RouteLoader contentRef={contentRef} />
    </HashRouter>
  )
}
