import React from 'react'
import A_Button from './A_Button.jsx'
import A_Typography from './A_Typography.jsx'

export default function A_PriceButton({ children, ...props }) {
  return (
    <A_Button {...props} variant="price">
      <A_Typography system="v2" variant="body-small" as="span" tone="inverse" outline="soft">
        {children}
      </A_Typography>
    </A_Button>
  )
}
