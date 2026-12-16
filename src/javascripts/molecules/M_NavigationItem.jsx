import React from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'

export default function M_NavigationItem({ number, title, description, offset, to, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      style={{ display: 'block', color: 'inherit', textDecoration: 'none', '--nav-offset': offset + 'px' }}
      className="navigation-item"
    >
      <A_Typography
        as="span"
        variant="nav"
      >
        {title}
      </A_Typography>
      <A_Typography variant="caption">
        {number} / {description}
      </A_Typography>
    </Link>
  )
}
