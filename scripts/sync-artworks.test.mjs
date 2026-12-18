import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchRecords, FIELDS, normalizeRecords } from './sync-artworks.mjs'

const record = (slug, order, overrides = {}) => ({
  id: 'rec-' + slug,
  fields: {
    [FIELDS.title]: 'Название',
    [FIELDS.artist]: 'Художник',
    [FIELDS.year]: 2025,
    [FIELDS.medium]: 'масло',
    [FIELDS.slug]: slug,
    [FIELDS.order]: order,
    ...overrides
  }
})

test('normalizes and sorts records; excludes unrequested fields', () => {
  const result = normalizeRecords([
    record('poliana-new-work', 2, { [FIELDS.medium]: undefined, privateField: 'not public' }),
    record('poliana-the-room', 1)
  ], ['new-work.png', 'the-room.jpg'])
  assert.deepEqual(result, [
    { title: 'Название', artist: 'Художник', year: '2025', medium: 'масло', slug: 'poliana-the-room', order: 1 },
    { title: 'Название', artist: 'Художник', year: '2025', slug: 'poliana-new-work', order: 2 }
  ])
})

test('rejects empty records, duplicate slugs, missing/ambiguous images, invalid fields', () => {
  const first = record('poliana-light', 1)
  assert.throws(() => normalizeRecords([], []), /empty/)
  assert.throws(() => normalizeRecords([first, first], ['light.png']), /Duplicate Slug/)
  assert.throws(() => normalizeRecords([first], []), /Missing or ambiguous/)
  assert.throws(() => normalizeRecords([first], ['light.png', 'light.jpg']), /Missing or ambiguous/)
  assert.throws(() => normalizeRecords([record('wrong-light', 1)], ['light.png']), /Slug must/)
  assert.throws(() => normalizeRecords([record('poliana-light', 0)], ['light.png']), /Порядок/)
  assert.throws(() => normalizeRecords([record('poliana-light', 1, { [FIELDS.title]: '' })], ['light.png']), /Название/)
})

test('requests only the public fields by ID and follows pagination', async () => {
  const requests = []
  const first = record('poliana-light', 1)
  const second = record('poliana-the-room', 2)
  const result = await fetchRecords('fake-test-token', async (url, options) => {
    requests.push(url)
    assert.equal(url.origin, 'https://api.airtable.com')
    assert.equal(options.headers.Authorization, 'Bearer fake-test-token')
    assert.equal(options.redirect, 'error')
    assert.equal(url.searchParams.get('returnFieldsByFieldId'), 'true')
    assert.deepEqual(url.searchParams.getAll('fields[]'), Object.values(FIELDS))
    assert.equal(url.searchParams.get('offset'), requests.length === 1 ? null : 'next/page')
    return { ok: true, json: async () => requests.length === 1 ? { records: [first], offset: 'next/page' } : { records: [second] } }
  })
  assert.deepEqual(result, [first, second])
  assert.equal(requests.length, 2)
})

test('fails closed on unauthorized responses and pagination loops', async () => {
  await assert.rejects(() => fetchRecords('fake-test-token', async () => ({ ok: false, status: 401 })), /HTTP 401/)
  await assert.rejects(() => fetchRecords('fake-test-token', async () => ({
    ok: true, json: async () => ({ records: [], offset: 'loop' })
  })), /repeated Airtable pagination/)
})

test('includes optional draft details; blank prices mean on request', () => {
  const values = {
    [FIELDS.description]: 'Черновой текст',
    [FIELDS.dimensions]: '30 × 40 см',
    [FIELDS.availability]: 'Уточняется',
    [FIELDS.isDemo]: true
  }
  const [priced, onRequest] = normalizeRecords([
    record('poliana-light', 1, { ...values, [FIELDS.price]: 37000 }),
    record('poliana-the-room', 2, { ...values, [FIELDS.price]: null })
  ], ['light.png', 'the-room.jpg'])
  assert.equal(priced.price, 37000)
  assert.equal(priced.isDemo, true)
  assert.equal(priced.description, 'Черновой текст')
  assert.equal(priced.dimensions, '30 × 40 см')
  assert.equal(priced.availability, 'Уточняется')
  assert.equal(onRequest.price, undefined)
  assert.throws(() => normalizeRecords([record('poliana-light', 1, { [FIELDS.price]: -1 })], ['light.png']), /Цена/)
  assert.equal(normalizeRecords([record('poliana-light', 1, { [FIELDS.isDemo]: false })], ['light.png'])[0].isDemo, undefined)
})
