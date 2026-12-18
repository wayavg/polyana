import React from 'react'
import M_HomeNotes from '../molecules/M_HomeNotes.jsx'

export default function T_HorizontalLayout({ children, className = '', as: Tag = 'main' }) {
  return (
    <Tag className={['spatial-grid', 'horizontal-screen', className].filter(Boolean).join(' ')}>
      <M_HomeNotes screen={className} />
      {children}
    </Tag>
  )
}
