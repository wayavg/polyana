import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scrollAxis } from '../src/javascripts/router/scrollGuideAxis.mjs'

const surface = (width = 1240, scrollWidth = width) => ({
  clientWidth: width, scrollWidth, clientHeight: 800, scrollHeight: 800,
  overflowX: 'auto', overflowY: 'hidden'
})
const doc = { clientHeight: 800, scrollHeight: 800 }
function axis(rail, page = doc) {
  return scrollAxis({ querySelector: () => rail }, el => el, page)
}

test('direction follows the rendered rail, not the route name', () => {
  assert.equal(axis(surface(1000, 1120)), 'x')
  assert.equal(axis(surface(1240)), 'none')
  assert.equal(axis(surface(1240, 1241)), 'none')
})
test('mobile document scroll overrides a non-scrollable overflowing gallery', () => {
  assert.equal(axis({ ...surface(390, 1120), overflowX: 'visible' }, { ...doc, scrollHeight: 2800 }), 'y')
  assert.equal(axis(null, { ...doc, scrollHeight: 2200 }), 'y')
})
test('embedded guide rail can scroll horizontally even on narrow screens', () => {
  assert.equal(axis(surface(390, 1800), { ...doc, scrollHeight: 1200 }), 'x')
})
test('document and inner vertical scrollers; content that fits has no cue', () => {
  assert.equal(axis({ ...surface(), overflowY: 'scroll', scrollHeight: 2100 }), 'y')
  assert.equal(axis(null), 'none')
})
