import React from 'react'
import { HashRouter, Link, Route, Routes } from 'react-router'
import P_HomePage from '../pages/P_HomePage.jsx'
import P_ArtworkPage from '../pages/P_ArtworkPage.jsx'

function NotFound() {
  return (
    <main>
      <h1>Страница не найдена</h1>
      <Link to="/">На главную</Link>
    </main>
  )
}

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<P_HomePage />} />
        <Route path="/works/light" element={<P_ArtworkPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  )
}
