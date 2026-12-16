import React from 'react'

export default function T_HorizontalLayout({ children, className = '', as: Tag = 'main' }) {
  return (
    <Tag className={['spatial-grid', 'horizontal-screen', className].filter(Boolean).join(' ')}>
      {children}
    </Tag>
  )
}
