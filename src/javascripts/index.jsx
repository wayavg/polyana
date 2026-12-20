import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './components/App.jsx'
import '../stylesheets/style.css'
import '../stylesheets/home-finish.css'
import '../stylesheets/mobile-layout.css'
import '../stylesheets/works-catalog.css'
import '../stylesheets/works-catalog-footer.css'
import '../stylesheets/works-notes.css'
import '../stylesheets/artists-hero.css'
import '../stylesheets/event-archive.css'
import '../stylesheets/event-archive-palette.css'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(<App />)
}
