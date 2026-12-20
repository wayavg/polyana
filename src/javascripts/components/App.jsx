import React from 'react'
import AppRouter from '../router/AppRouter.jsx'

export default function App() {
  return <>
    <svg className="typography-effects" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="polyana-heading-imprint" x="-4%" y="-12%" width="108%" height="124%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".17 .23" numOctaves="2" seed="12" result="paperGrain" />
          <feDisplacementMap in="SourceGraphic" in2="paperGrain" scale="2.1" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="polyana-type-imprint" x="-4%" y="-12%" width="108%" height="124%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".26 .34" numOctaves="1" seed="12" result="paperGrain" />
          <feDisplacementMap in="SourceGraphic" in2="paperGrain" scale=".65" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
    <AppRouter />
  </>
}
