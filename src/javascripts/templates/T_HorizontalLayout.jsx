import React from 'react'

export default function T_HorizontalLayout({ children, className = '' }) {
  return (
    <main className={['spatial-grid', 'horizontal-screen', className].filter(Boolean).join(' ')}>
      {children}
    </main>
  )
}
