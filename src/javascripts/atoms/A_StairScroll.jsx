import React from 'react'
import '../../stylesheets/stair-scroll.css'

// The contact and passing poses alternate like a small, four-frame walking
// cycle. Two treads pass under the feet in one loop, so neither the runner
// nor the staircase has to jump back into place.
const poses = [
  { arms: 'M20.5 12.5 16 15 15.5 18.5 M22.5 13.5 25 16 28.5 17', legs: 'M20 19 18.5 22.8 15.2 23.8 M21 19 23.5 24 25.4 29.8' },
  { arms: 'M20.5 12.5 18 15.4 18.5 18.5 M22.5 13.5 24.7 16 27 16.9', legs: 'M20 19 23 22.8 19.2 25.8 M21 19 22.1 24.8 22.5 28.1' },
  { arms: 'M20.5 12.5 18 15.6 20 18 M22.5 13.5 26.4 14.6 29.1 15.6', legs: 'M20 19 23.6 23.5 26.2 29.8 M21 19 20.1 23.4 16.3 26.6' },
  { arms: 'M20.5 12.5 16.1 15.1 16.7 18.3 M22.5 13.5 25 15.9 27.1 16.7', legs: 'M20 19 20.4 24.5 21.3 28.2 M21 19 24 23 20.6 26.3' }
]

export default function A_StairScroll({ onClick, label = 'Дальше по странице', controls }) {
  return (
    <button className="stair-scroll" type="button" onClick={onClick} aria-label={label} aria-controls={controls} title={label}>
      <svg viewBox="0 0 42 42" aria-hidden="true" focusable="false">
        <rect x="1" y="1" width="40" height="40" rx="1" fill="white" stroke="currentColor" strokeWidth="2"/>
        <svg x="4" y="3" width="34" height="35" viewBox="4 3 34 35" overflow="hidden">
          <path className="stair-scroll__stairs" d="M-8 16h6v3h6v3h6v3h6v3h6v3h6v3h6v3h6v3h6v3h6v3h6"
            stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill="none" />
          <g className="stair-scroll__figure">
            <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {poses.map(({ arms, legs }, index) => (
                <g className={'stair-scroll__pose stair-scroll__pose--' + index} key={index}>
                  <path d={arms} strokeWidth="2.8" />
                  <path d={legs} strokeWidth="3.3" />
                </g>
              ))}
            </g>
            <path fill="currentColor" d="M19.9 10.7q1.5-1.1 3-.1 1.5.9 1 2.8l-1.5 5.9q-.4 1.9-2.1 2-2.4.1-2.4-2.1l.8-6.1q.3-1.6 1.2-2.4z"/>
            <circle cx="23.1" cy="6.8" r="2.6" fill="currentColor"/>
          </g>
        </svg>
      </svg>
    </button>
  )
}
