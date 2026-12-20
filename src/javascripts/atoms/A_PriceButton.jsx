import React from 'react'
import { Link } from 'react-router'
import A_Typography from './A_Typography.jsx'
import enterPictogram from '../../assets/images/cta-enter.svg'

export default function A_PriceButton({ children, to, ...props }) {
  return (
    <Link to={to} className="a-button a-cta a-button--price" {...props}>
      <span>
        <A_Typography system="v2" variant="body-small" as="span" tone="inverse" outline="soft">
          {children}
        </A_Typography>
      </span>
      <span className="a-cta__icon" aria-hidden="true">
        <img src={enterPictogram} alt="" width={57} height={32} />
      </span>
    </Link>
  )
}
