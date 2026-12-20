import React, { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import useMobileMenuVisibility, { MOBILE_MENU_MEDIA } from '../hooks/useMobileMenuVisibility.js'
import A_Typography from '../atoms/A_Typography.jsx'
import A_CTAButton from '../atoms/A_CTAButton.jsx'
import menuStairs from '../../assets/images/menu-stairs.svg'
import { paths, SECTION_LINKS } from '../router/paths.js'

export default function O_Menu({ returnToHero } = {}) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef(null)
  const toggleRef = useRef(null)
  const panelRef = useRef(null)
  const pointerInside = useRef(false)
  const panelId = useId()
  const { pathname } = useLocation()
  const scrollHidden = useMobileMenuVisibility(rootRef, isOpen, pathname)

  useEffect(() => {
    if (!isOpen) return
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        toggleRef.current?.focus()
      }
    }
    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isOpen])

  const close = () => setIsOpen(false)
  const onBrandClick = (event) => {
    // Preserve native open-in-tab, downloads via the context menu and
    // React Router navigation from every page other than the home rail.
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    close()
    if (!returnToHero) return
    event.preventDefault()
    returnToHero(event.detail === 0)
  }

  return (
    <header className="compact-menu" ref={rootRef} data-open={isOpen} data-scroll-hidden={scrollHidden}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse' || window.matchMedia(MOBILE_MENU_MEDIA).matches) return
        pointerInside.current = true
        setIsOpen(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse' || window.matchMedia(MOBILE_MENU_MEDIA).matches) return
        pointerInside.current = false
        // Do not hide a link while it has keyboard focus.
        if (!panelRef.current?.contains(document.activeElement)) close()
      }}
      onBlur={(event) => {
        if (!pointerInside.current && !event.currentTarget.contains(event.relatedTarget)) close()
      }}>
      <div className="compact-menu__header">
        <Link className="compact-menu__brand" to={paths.home} onClick={onBrandClick}
          aria-label={returnToHero ? 'Поляна: к началу главной' : 'Поляна: на главную'}>
          <A_Typography system="v2" variant="wordmark" tone="ink">поляна</A_Typography>
        </Link>
        <button type="button" className="compact-menu__toggle" ref={toggleRef}
          aria-expanded={isOpen} aria-controls={panelId}
          aria-label={isOpen ? 'Свернуть меню' : 'Развернуть меню'}
          onClick={() => setIsOpen(current => !current)}>
          <img className="compact-menu__pictogram" src={menuStairs} alt="" width={42} height={42} />
        </button>
      </div>
      <div className="compact-menu__panel" ref={panelRef} id={panelId} inert={!isOpen} aria-hidden={!isOpen}>
        <div className="compact-menu__panel-clip">
          <div className="compact-menu__panel-content">
        <nav className="compact-menu__links" aria-label="Основные разделы">
          {SECTION_LINKS.map(({ to, title }) => (
            <Link key={to} to={to} onClick={close}>
              <A_Typography system="v2" variant="menu-link" as="span">{title}</A_Typography>
            </Link>
          ))}
        </nav>
        <A_CTAButton variant="accent" className="compact-menu__purchase" to={paths.works} onClick={close}>
          приобрести работу
        </A_CTAButton>
          </div>
        </div>
      </div>
    </header>
  )
}
