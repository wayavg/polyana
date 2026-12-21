import React, { useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import { scrollAxis } from '../router/scrollGuideAxis.mjs'
import '../../stylesheets/route-loader.css'

function visibleAssets(content) {
  const images = content.querySelectorAll('main img')
  const promises = []
  for (const img of images) {
    // Don't promote lazy images, wait on the entire catalogue, or download
    // a second copy: decode only images already selected in this viewport.
    if (!img.currentSrc || typeof img.decode !== 'function') continue
    const box = img.getBoundingClientRect()
    if (!box.width || !box.height || box.right <= 0 || box.bottom <= 0 ||
        box.left >= window.innerWidth || box.top >= window.innerHeight) continue
    promises.push(img.decode())
    if (promises.length === 4) break
  }
  if (document.fonts) promises.push(document.fonts.ready)
  return Promise.allSettled(promises)
}

function Arrow({ children }) {
  return <span className="route-loader__arrow" aria-hidden="true"><span>{children}</span></span>
}

function Curtain({ contentRef }) {
  const [axis, setAxis] = useState('none')
  const [stage, setStage] = useState('loading')
  const closeRef = useRef(null)

  useLayoutEffect(() => {
    const content = contentRef.current
    if (!content) return
    const started = performance.now()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let closed = false, finishStarted = false, timer, watchdog, fade, frame
    const measure = () => {
      const current = scrollAxis(content)
      if (!closed) setAxis(current)
      return current
    }
    const close = () => {
      if (closed) return
      closed = true
      release()
      setStage('closed')
    }
    const finish = () => {
      if (closed || finishStarted) return
      finishStarted = true
      clearTimeout(watchdog)
      if (reduced.matches) return close()
      setStage('revealing')
      fade = window.setTimeout(close, 170)
    }
    const skip = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || closed) return
      if (e.key === 'Escape' || e.key === 'Tab') close()
    }
    function release() {
      closeRef.current = null
      content.inert = false
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      clearTimeout(watchdog)
      clearTimeout(fade)
      window.removeEventListener('resize', measure)
      window.removeEventListener('keydown', skip, true)
    }
    content.inert = true
    closeRef.current = close
    measure()
    window.addEventListener('keydown', skip, true)
    window.addEventListener('resize', measure)
    frame = requestAnimationFrame(() => {
      visibleAssets(content).then(() => {
        if (closed || finishStarted) return
        const hasDirection = measure() !== 'none'
        // A short reading beat for the cue, not a mandatory entrance step.
        const remaining = (hasDirection ? 1100 : 0) - (performance.now() - started)
        timer = window.setTimeout(finish, Math.max(0, remaining))
      })
    })
    watchdog = window.setTimeout(finish, 3400)
    return () => {
      closed = true
      release()
    }
  }, [contentRef])

  if (stage === 'closed') return null
  const label = axis === 'x' ? 'листайте влево и вправо' : axis === 'y' ? 'листайте вниз' : 'загрузка'
  return <div className="route-loader" data-axis={axis} data-stage={stage} role="status" aria-live="polite"
    onWheel={e => { if (!e.ctrlKey && !e.metaKey) closeRef.current?.() }}
    onPointerDown={() => closeRef.current?.()}>
    <div className="route-loader__group">
      <A_WalkingPictogram />
      <div className="route-loader__caption">
        {axis !== 'none' && <Arrow>{axis === 'x' ? '←' : '↓'}</Arrow>}
        <A_Typography as="span" system="v2" variant="h3" className="route-loader__label">{label}</A_Typography>
        {axis !== 'none' && <Arrow>{axis === 'x' ? '→' : '↓'}</Arrow>}
      </div>
      <span className="route-loader__track" aria-hidden="true" />
    </div>
  </div>
}

const mobileLayout = '(max-width: 700px)'

function PageGuide({ contentRef }) {
  // Decide before mounting the curtain: mobile entries must never make the
  // document inert, start a timer, or wait for images to decode.
  const [eligible, setEligible] = useState(() => !window.matchMedia(mobileLayout).matches)
  useLayoutEffect(() => {
    if (!eligible) return
    const media = window.matchMedia(mobileLayout)
    const stopOnMobile = () => { if (media.matches) setEligible(false) }
    media.addEventListener('change', stopOnMobile)
    stopOnMobile()
    return () => media.removeEventListener('change', stopOnMobile)
  }, [eligible])
  // Crossing back to desktop isn't a navigation and mustn't replay the cue.
  return eligible ? <Curtain contentRef={contentRef} /> : null
}

export default function O_RouteLoader({ contentRef }) {
  const { pathname } = useLocation()
  // Search/anchor changes on the mounted page don't interrupt reading or filtering.
  return <PageGuide key={pathname} contentRef={contentRef} />
}
