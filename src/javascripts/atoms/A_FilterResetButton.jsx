import React from 'react'

export default function A_FilterResetButton({ className, onClick }) {
  return <button type="button" className={className} aria-label="Сбросить фильтры"
    title="Сбросить фильтры" onClick={onClick}>
    <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4.6 3.8h3.5l4 5.7 4-5.7h3.4l-5.7 8.1 5.9 8.3h-3.5l-4.1-5.9-4.2 5.9H4.4l5.9-8.3z" />
    </svg>
  </button>
}
