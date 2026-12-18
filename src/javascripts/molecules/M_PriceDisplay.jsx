import React from 'react'
import A_Typography from '../atoms/A_Typography.jsx'

export const formatRuble = (value) =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
    .format(value)
    .replace(/\u00a0/g, ' ') + ' ₽'

export const formatArtworkPrice = (price, isDemo = false) =>
  Number.isFinite(price) ? (isDemo ? '≈ ' : '') + formatRuble(price) : 'По запросу'

export default function M_PriceDisplay({ price, note, compact = false, isDemo = false }) {
  return (
    <div className={'price-display ' + (compact ? 'price-display--compact' : '')}>
      <A_Typography variant="eyebrow">{isDemo && Number.isFinite(price) ? 'ПРИМЕРНАЯ СТОИМОСТЬ' : 'СТОИМОСТЬ'}</A_Typography>
      <A_Typography
        as="p"
        variant={compact ? 'h2' : 'h1'}
      >
        {formatArtworkPrice(price, isDemo)}
      </A_Typography>
      {note && <A_Typography variant="caption">{note}</A_Typography>}
    </div>
  )
}
