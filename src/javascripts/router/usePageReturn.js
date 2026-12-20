import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router'
import { paths } from './paths.js'

// Mark only entries visited by this router. A referrer or history.length
// cannot tell whether Back would leave the site. Keep the mark on the entry
// so refreshing a detail page, Back and Forward retain the correct trail.
const PREVIOUS = 'polyanaPreviousPage'

export function useRecordPageReturn() {
  const { key, pathname, search, hash } = useLocation()
  const action = useNavigationType()
  const last = useRef(null)

  useLayoutEffect(() => {
    const state = window.history.state
    const index = state?.idx
    if (!Number.isInteger(index)) {
      last.current = null
      return
    }

    const prior = last.current
    let previous = state[PREVIOUS] ?? null
    if (action === 'PUSH' && prior && prior.index + 1 === index) {
      // A filter/query or anchor on the same page is not another page.
      previous = prior.pathname === pathname ? prior.previous : prior.index
    } else if (action === 'REPLACE' && prior && prior.index === index) {
      previous = prior.previous
    }

    if (state[PREVIOUS] !== previous) {
      window.history.replaceState({ ...state, [PREVIOUS]: previous }, '')
    }
    last.current = { index, pathname, previous }
  }, [action, key, pathname, search, hash])
}

function directEntryParent(pathname) {
  const [section, detail] = pathname.split('/').filter(Boolean)
  const parent = '/' + section
  return detail && [paths.works, paths.artists, paths.events].includes(parent) ? parent : paths.home
}

export function usePageReturn() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return () => {
    const state = window.history.state
    const index = state?.idx
    const previous = state?.[PREVIOUS]
    if (Number.isInteger(index) && Number.isInteger(previous) && previous >= 0 && previous < index) {
      navigate(previous - index)
    } else {
      // Opening a shared detail link should lead into its catalogue, not to
      // the site that linked here. Replace to avoid a detail/catalogue loop.
      navigate(directEntryParent(pathname), { replace: true })
    }
  }
}
