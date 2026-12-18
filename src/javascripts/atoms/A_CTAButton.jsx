import React from 'react'
import { Link } from 'react-router'
import A_Typography from './A_Typography.jsx'
import enterPictogram from '../../assets/images/cta-enter.svg'

export default function A_CTAButton({
  children, to, variant = 'accent', className = '', type = 'button', ...props
}) {
  const Tag = to ? Link : 'button'
  const showPictogram = variant === 'accent' || variant === 'secondary'
  return (
    <Tag {...props} {...(to ? { to } : { type })}
      className={['a-cta', 'a-cta--' + variant, className].filter(Boolean).join(' ')}>
      <A_Typography system="v2" variant="button" as="span" className="a-cta__label">
        {children}
      </A_Typography>
      {showPictogram && (
        <span className="a-cta__icon" aria-hidden="true">
          <img src={enterPictogram} alt="" width={57} height={32} />
        </span>
      )}
    </Tag>
  )
}
