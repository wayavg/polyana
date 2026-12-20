import React from 'react'
import { Link } from 'react-router'
import A_Typography from './A_Typography.jsx'

export default function A_PriceButton({ children, to, ...props }) {
  return (
    <Link to={to} className="a-button a-cta a-button--price" {...props}>
      <A_Typography system="v2" variant="body-small" as="span">
        {children}
      </A_Typography>
    </Link>
  )
}
