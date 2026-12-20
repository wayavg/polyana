import React from 'react'
import { Link } from 'react-router'
import A_Typography from './A_Typography.jsx'
import A_WalkingPictogram from './A_WalkingPictogram.jsx'

export default function A_EditorialLink({ to, href, className = '', variant = 'button', children, icon = <A_WalkingPictogram />, ...props }) {
  const target = to != null ? { as: Link, to } : { as: 'a', href }
  return <A_Typography system="v2" variant={variant} tone="ink" {...target}
    className={['editorial-link', className].filter(Boolean).join(' ')} {...props}>
    <span className="imprint-label">{children}</span> {icon}
  </A_Typography>
}
