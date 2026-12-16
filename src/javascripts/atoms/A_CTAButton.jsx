import React from 'react'
import { Link } from 'react-router'
import A_Typography from './A_Typography.jsx'

export default function A_CTAButton({
  children, to, icon, className = '', type = 'button', ...props
}) {
  const Tag = to ? Link : 'button'
  return (
    <Tag {...props} {...(to ? { to } : { type })}
      className={['a-cta', className].filter(Boolean).join(' ')}>
      <A_Typography system="v2" variant="button" as="span" className="a-cta__label">
        {children}
      </A_Typography>
      <span className="a-cta__icon" aria-hidden="true">{icon ?? '→'}</span>
    </Tag>
  )
}
