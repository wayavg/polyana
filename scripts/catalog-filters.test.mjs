import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import assert from 'node:assert/strict'

// The app is bundled as ESM, but the root package is CommonJS for Webpack.
// Import this standalone app module as ESM on all supported Node 20 releases.
const moduleSource = await readFile(new URL('../src/javascripts/data/catalogFilters.js', import.meta.url))
const {
  UNKNOWN_ARTWORK_KIND,
  getArtworkKind,
  getCatalogFilterOptions,
  getDesktopCatalogKindOptions,
  filterCatalogArtworks
} =
  await import('data:text/javascript;base64,' + moduleSource.toString('base64'))
const artworks = JSON.parse(await readFile(new URL('../src/javascripts/data/artworks.json', import.meta.url), 'utf8'))
const slugs = records => records.map(record => record.slug)

test('explicit category takes precedence over technique, editorial lookup, and canvas', () => {
  assert.equal(getArtworkKind({ category: 'КОЛЛАЖ', medium: 'холст, масло' }), 'Коллаж')
  assert.equal(getArtworkKind({ category: 'Картины', medium: 'коллаж' }), 'Живопись')
  assert.equal(getArtworkKind({ category: 'Инсталляция', medium: 'акрил, холст' }), 'Инсталляция')
  assert.equal(getArtworkKind({ category: 'Графика', slug: 'poliana-transition' }), 'Графика')
})

test('fallback identifies clear techniques but does not guess from support or bare materials', () => {
  assert.equal(getArtworkKind({ medium: 'коллаж на холсте, акрил' }), 'Коллаж')
  assert.equal(getArtworkKind({ medium: 'баннерная ткань, масло, акрил' }), 'Живопись')
  assert.equal(getArtworkKind({ medium: 'кембрийская глина, ангобы, глазурь' }), 'Керамика')
  assert.equal(getArtworkKind({ medium: 'сталь' }), UNKNOWN_ARTWORK_KIND)
  assert.equal(getArtworkKind({ medium: 'холст' }), UNKNOWN_ARTWORK_KIND)
  assert.equal(getArtworkKind({ medium: 'глина' }), UNKNOWN_ARTWORK_KIND)
  assert.equal(getArtworkKind({}), UNKNOWN_ARTWORK_KIND)
})

test('the checked-in catalogue yields only the real artists, years, and kinds', () => {
  const options = getCatalogFilterOptions(artworks)
  assert.deepEqual(options.author, [
    'Анна Гончарова', 'Антон Шульгин', 'Владимир Горбунов', 'Илья Шалашов', 'Николай Бакулев', 'Полина Уварова'
  ])
  assert.deepEqual(options.kind, [
    'Графика', 'Живопись', 'Керамика', 'Коллаж', UNKNOWN_ARTWORK_KIND, 'Скульптура'
  ])
  assert.deepEqual(options.year, ['2010', '2018', '2019', '2020', '2023', '2024', '2025', '2026'])
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, { kind: 'Скульптура' })), [
    'poliana-transition', 'poliana-ilya-portfolio', 'poliana-anima', 'poliana-shalashov-futuroarkhaika'
  ])
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, { kind: 'Живопись', author: 'Владимир Горбунов' })), [
    'poliana-gorbunov-fabrika-road', 'poliana-gorbunov-fabrika-winter'
  ])
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, { kind: 'Графика', author: 'Полина Уварова' })), [
    'poliana-kak-lidka'
  ])
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, { kind: 'Графика', author: 'Владимир Горбунов' })), [
    'poliana-for-d-s', 'poliana-gorbunov-poberezhye'
  ])
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, { kind: 'Графика', author: 'Николай Бакулев' })), [
    'poliana-bakulev-veter-gazeta'
  ])
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, { kind: UNKNOWN_ARTWORK_KIND })), [
    'poliana-polina-when-alone'
  ])
})

test('legacy URL parameters combine, preserve catalogue order, and clear independently', () => {
  const params = new URLSearchParams({ author: 'Анна Гончарова', kind: 'Живопись', year: '2025' })
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, params)), [
    'poliana-light', 'poliana-the-room', 'poliana-movement', 'poliana-perspective'
  ])
  params.set('year', '2023')
  assert.deepEqual(filterCatalogArtworks(artworks, params), [])
  assert.equal(params.get('year'), '2023')
  params.delete('year')
  assert.equal(filterCatalogArtworks(artworks, params).length, 4)
  assert.deepEqual(filterCatalogArtworks(artworks), artworks)
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, { kind: 'коллажи' })), ['poliana-circles', 'poliana-krasnaya', 'poliana-shulgin-tsvety-v-slovakh'])
})

test('desktop material filter uses the runtime steel enrichment without changing legacy sculpture', () => {
  // Mirror the documented enrichment in artworks.js, not a change to the snapshot.
  const runtime = artworks.map(work => work.slug === 'poliana-ilya-portfolio'
    ? { ...work, medium: work.medium || 'сталь' }
    : work)
  assert.deepEqual(getDesktopCatalogKindOptions(runtime), [
    'Графика', 'Живопись', 'Керамика', 'Коллаж', 'Металл'
  ])
  assert.ok(getCatalogFilterOptions(runtime).kind.includes('Скульптура'))
  assert.deepEqual(slugs(filterCatalogArtworks(artworks, { kind: 'Металл' })), ['poliana-transition', 'poliana-anima', 'poliana-shalashov-futuroarkhaika'])
  assert.deepEqual(slugs(filterCatalogArtworks(runtime, { kind: 'Металл' })), [
    'poliana-transition', 'poliana-ilya-portfolio', 'poliana-anima', 'poliana-shalashov-futuroarkhaika'
  ])
  assert.deepEqual(
    filterCatalogArtworks(runtime, { kind: 'Металл' }),
    filterCatalogArtworks(runtime, { kind: 'Скульптура' })
  )
  const params = new URLSearchParams({ kind: 'Металл', year: '2025', author: 'Илья Шалашов' })
  assert.deepEqual(slugs(filterCatalogArtworks(runtime, params)), ['poliana-ilya-portfolio'])
  params.set('author', 'Анна Гончарова')
  assert.deepEqual(filterCatalogArtworks(runtime, params), [])
})

test('metal and sculptural technique stay independent for mixed materials', () => {
  const metalCollage = { category: 'Коллаж', medium: 'бумага, нержавеющая сталь' }
  const woodenSculpture = { category: 'Скульптура', medium: 'дерево' }
  const bronzeSculpture = { category: 'Скульптура', medium: 'бронза, литьё' }
  const foilEffect = { medium: 'металлизированная плёнка, имитация золота' }
  const records = [metalCollage, woodenSculpture, bronzeSculpture, foilEffect]
  assert.deepEqual(getDesktopCatalogKindOptions(records), ['Коллаж', 'Металл', 'Скульптура'])
  assert.deepEqual(getDesktopCatalogKindOptions([woodenSculpture, foilEffect]), ['Скульптура'])
  assert.deepEqual(filterCatalogArtworks(records, { kind: 'металл' }), [metalCollage, bronzeSculpture])
  assert.deepEqual(filterCatalogArtworks(records, { kind: 'Скульптура' }), [woodenSculpture, bronzeSculpture])
  assert.deepEqual(filterCatalogArtworks(records, { kind: 'Коллаж' }), [metalCollage])
})
