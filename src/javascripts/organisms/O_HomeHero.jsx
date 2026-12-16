import React, { useCallback, useState } from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import M_HomeArtwork from '../molecules/M_HomeArtwork.jsx'
import O_PurchaseDialog from './O_PurchaseDialog.jsx'
import { paths } from '../router/paths.js'

// Content taken from the first frame of the approved horizontal layout.
// Original artwork, texture and exit pictogram are pending asset transfer.
const HERO_ARTWORK = {
  title: 'Переходные состояния',
  artist: 'Илья Шалашов',
  artistId: 'ilya-shalashov',
  year: 2023,
  medium: 'Сталь',
  price: 100000
}

export default function O_HomeHero() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const closeDialog = useCallback(() => setDialogOpen(false), [])
  return (
    <>
      <section className="home-hero__intro" aria-labelledby="home-hero-title">
        <A_Typography system="v2" variant="h1" tone="ink" id="home-hero-title">
          на поляне много<br />голосов
        </A_Typography>
        <div className="home-hero__copy">
          <A_Typography system="v2" variant="body">
            создаём работы, собираем выставки<br />и встречаемся вокруг искусства
          </A_Typography>
          <div className="home-hero__labels">
            <A_Typography system="v2" variant="accent-caption" tone="ink">санкт-петербург</A_Typography>
            <A_Typography system="v2" variant="accent-caption" tone="ink">независимое объединение художников</A_Typography>
          </div>
        </div>
        <Link className="home-hero__purchase" to={paths.works}>
          <A_Typography system="v2" variant="button" tone="inverse">приобрести работу</A_Typography>
          <span className="home-hero__icon-slot" aria-hidden="true">→</span>
        </Link>
      </section>
      <M_HomeArtwork artwork={HERO_ARTWORK} onPurchase={() => setDialogOpen(true)} />
      <O_PurchaseDialog artwork={HERO_ARTWORK} isOpen={dialogOpen} onClose={closeDialog} />
    </>
  )
}
