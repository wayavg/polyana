import React from 'react'
import { Link } from 'react-router'
import A_Typography from './A_Typography.jsx'
import A_WalkingPictogram from './A_WalkingPictogram.jsx'

export default function A_PriceButton({ children, to, ...props }) {
  return (
    <Link to={to} className="a-button a-button--price" {...props}>
      <span>
        <A_Typography system="v2" variant="body-small" as="span" tone="inverse" outline="soft">
          {children}
        </A_Typography>
      </span>
      <A_WalkingPictogram />
    </Link>
  )
}
