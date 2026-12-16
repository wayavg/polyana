import React from 'react'
import A_Typography from '../atoms/A_Typography.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { SPACE } from '../data/space.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function O_HomeAddress() {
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
      {/* Columns 3–4 are reserved for the original artwork photograph. */}
    </T_HorizontalLayout>
  )
}
