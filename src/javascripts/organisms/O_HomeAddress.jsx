import React, { useState, useCallback } from 'react'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_PurchaseDialog from './O_PurchaseDialog.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import A_Typography from '../atoms/A_Typography.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { SPACE } from '../data/space.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function O_HomeAddress() {
  const artwork = ARTWORKS.find(work => work.slug === 'poliana-vase-left')
  const [selected, setSelected] = useState(null)
  const close = useCallback(() => setSelected(null), [])
  return (
    <T_HorizontalLayout as="section" className="home-address-screen">
      <div className="home-address__intro">
        <A_Typography system="v2" variant="h2" tone="ink">
          адрес пространства
        </A_Typography>
        <div className="home-address__details">
          <address className="home-address__location">
            <A_Typography system="v2" variant="body">
              {SPACE.city},<br />
              {formatRussianText(SPACE.address)}
            </A_Typography>
          </address>
          <A_Typography system="v2" variant="body">
            {formatRussianText(SPACE.hours)}
          </A_Typography>
        </div>
      </div>
      {artwork && <M_ArtworkCard artwork={artwork} artworkHref={paths.artwork(artwork.id)}
        onPurchase={setSelected} className="home-address__artwork home-works__card" />}
      {selected && <O_PurchaseDialog artwork={selected} isOpen onClose={close} />}
    </T_HorizontalLayout>
  )
}
