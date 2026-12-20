import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_Menu from '../organisms/O_Menu.jsx'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import { HOME_MEDIA } from '../data/homeMedia.js'
import useHorizontalWheel from '../hooks/useHorizontalWheel.js'
import useNoteParallax from '../hooks/useNoteParallax.js'
import menuBack from '../../assets/images/menu-back.svg'
import { usePageReturn } from '../router/usePageReturn.js'
import { paths } from '../router/paths.js'

export function PaperTexture() {
  return HOME_MEDIA.texture ? <div className="home-texture-overlay" aria-hidden="true"
    style={{ backgroundImage: 'url("' + HOME_MEDIA.texture + '")' }} /> : null
}
export function Signpost({ to, children, className = '' }) {
  return <A_EditorialLink className={className} to={to}>{children}</A_EditorialLink>
}
export function SectionName({ children }) { return <span className="folio-kicker">{children}</span> }
export function Intro({ kicker, title, lead, children }) {
  return <header className="folio-intro">
    {kicker && <SectionName>{kicker}</SectionName>}<h1>{title}</h1>
    <div className="folio-intro__body">{lead && <p>{lead}</p>}{children}</div>
  </header>
}
export function IndexNumber({ index, total }) { return <span className="folio-index">{String(index).padStart(2, '0')} / {String(total).padStart(2, '0')}</span> }

export default function T_ExhibitionLayout({ title, horizontal = false, children, section, resetKey = '', className = '', style, toolbar, wheelAcrossLayout = false, catalogHandwriting = false, showTopline = true, footer = null, mobileFooter = false, parallaxInFooter = false }) {
  const { ref, layoutRef } = useHorizontalWheel({ enabled: horizontal, acrossLayout: wheelAcrossLayout })
  useNoteParallax(parallaxInFooter && !horizontal ? layoutRef : ref, {
    horizontal, refreshKey: resetKey, catalogue: catalogHandwriting
  })
  const bar = useRef(null)
  const menu = useRef(null)
  const returnLayer = useRef(null)
  const goBack = usePageReturn()
  useLayoutEffect(() => {
    const header = menu.current?.querySelector('.compact-menu')
    const layer = returnLayer.current
    if (!header || !layer) return
    const measure = () => layoutRef.current?.style.setProperty('--interior-menu-width', header.offsetWidth + 'px')
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    measure()
    return () => observer.disconnect()
  }, [layoutRef])
  const { pathname } = useLocation()
  const [canScroll, setCanScroll] = useState(false)
  useEffect(() => { document.title = title + ' | Поляна' }, [title])
  useEffect(() => {
    const rail = ref.current
    if (!horizontal || !rail) return
    rail.scrollLeft = 0
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth
      setCanScroll(max > 2)
      returnLayer.current?.style.setProperty('--rail-offset', -rail.scrollLeft + 'px')
      if (bar.current) bar.current.style.setProperty('--position', max > 0 ? Math.max(0, Math.min(1, rail.scrollLeft / max)) : 0)
    }
    const observer = new ResizeObserver(update)
    observer.observe(rail)
    Array.from(rail.children).forEach(n => observer.observe(n))
    rail.addEventListener('scroll', update, { passive: true })
    update()
    return () => { rail.removeEventListener('scroll', update); observer.disconnect() }
  }, [horizontal, pathname, resetKey, ref])
  const keyboard = e => {
    if (e.target !== e.currentTarget || !horizontal || window.matchMedia('(max-width: 700px)').matches) return
    const el = e.currentTarget
    const step = Math.max(240, el.clientWidth * .76)
    const dest = { ArrowRight: el.scrollLeft + step, PageDown: el.scrollLeft + step, ArrowLeft: el.scrollLeft - step, PageUp: el.scrollLeft - step, Home: 0, End: el.scrollWidth }[e.key]
    if (dest !== undefined) { e.preventDefault(); el.scrollTo({ left: dest, behavior: 'instant' }) }
  }
  return <div ref={layoutRef} className={['folio', horizontal ? 'folio--rail' : 'folio--vertical', className].filter(Boolean).join(' ')} style={style}>
    <a className="folio-skip" href="#folio-main" onClick={e => { e.preventDefault(); document.getElementById('folio-main')?.focus() }}>К содержанию</a>
    <div ref={menu} className="home-fixed-menu spatial-grid"><O_Menu />{toolbar}</div>
    {pathname !== paths.home && <div ref={returnLayer} className="folio-return-layer">
      <button type="button" className="folio-return" aria-label="Вернуться назад"
        title="Вернуться назад" onClick={goBack}>
        <img src={menuBack} alt="" width={72} height={42} />
      </button>
    </div>}
    {showTopline && <div className="folio-topline"><Link to={paths.home}>поляна</Link><span>/</span><span>{section || title}</span></div>}
    {horizontal ? <main id="folio-main" ref={ref} className="folio-rail" tabIndex={0} aria-label={title} onKeyDown={keyboard}>{children}</main>
      : <main id="folio-main" ref={ref} className="folio-document" tabIndex={-1}>{children}</main>}
    {horizontal && <div ref={bar} className="folio-position" hidden={!canScroll} aria-hidden="true"><span>листайте вбок</span><i /></div>}
    {footer || (mobileFooter && <div className="folio-mobile-footer"><O_HomeFooter /></div>)}
    <PaperTexture />
  </div>
}
