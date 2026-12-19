export const UNKNOWN_ARTWORK_KIND = 'Не указан'
const METAL_FILTER = 'Металл'
const SCULPTURE_KIND = 'Скульптура'

function key(value) {
  return typeof value === 'string' ? value.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е') : ''
}

const categoryAliases = new Map([
  ['живопись', 'Живопись'],
  ['картина', 'Живопись'],
  ['картины', 'Живопись'],
  ['коллаж', 'Коллаж'],
  ['коллажи', 'Коллаж'],
  ['керамика', 'Керамика'],
  ['графика', 'Графика'],
  ['скульптура', 'Скульптура'],
  ['скульптуры', 'Скульптура'],
  ['не указан', UNKNOWN_ARTWORK_KIND]
])

// These specific works are documented as sculptural objects. Steel alone
// cannot identify a work's kind.
// Sources: https://iliashalashov.com/pieriekhodnyie_sostoianiia
//          https://iliashalashov.com/obiekty (Sculpture — «Зерна»)
const editorialKinds = new Map([
  ['poliana-transition', 'Скульптура'],
  ['poliana-ilya-portfolio', 'Скульптура'],
  // The artists' portfolios document these forms; materials alone do not.
  ['poliana-gorbunov-fabrika-road', 'Живопись'],
  ['poliana-gorbunov-fabrika-winter', 'Живопись'],
  ['poliana-kak-lidka', 'Графика'],
  ['poliana-krasnaya', 'Коллаж'],
  ['poliana-anima', 'Скульптура'],
  ['poliana-shalashov-futuroarkhaika', 'Скульптура'],
  ['poliana-gorbunov-poberezhye', 'Графика'],
  ['poliana-bakulev-veter-gazeta', 'Графика'],
  ['poliana-shulgin-tsvety-v-slovakh', 'Коллаж']
])

export function getArtworkKind(artwork) {
  const explicit = typeof artwork.category === 'string' ? artwork.category.trim() : ''
  if (explicit) return categoryAliases.get(key(explicit)) || explicit

  const editorial = editorialKinds.get(artwork.slug)
  if (editorial) return editorial

  // Prefer evidence of a technique to evidence of a surface or raw material.
  // For example, acrylic on canvas can still be a collage.
  const medium = key(artwork.medium)
  const words = medium.split(/[^а-яa-z]+/u)
  const has = (...terms) => terms.some(term => words.includes(term))
  if (has('коллаж', 'коллажа', 'коллажная')) return 'Коллаж'
  if (has('графика', 'офорт', 'линогравюра', 'литография', 'ксилография')) return 'Графика'
  if (has('керамика', 'керамический', 'керамическая') ||
      (has('глина') && has('ангоб', 'ангобы', 'глазурь'))) return 'Керамика'
  if (has('скульптура')) return 'Скульптура'
  if (has('живопись') ||
      (has('масло', 'акрил', 'темпера') && has('холст', 'ткань', 'доска'))) return 'Живопись'
  return UNKNOWN_ARTWORK_KIND
}

// The desktop metal filter describes material, not artistic technique.
// Match material names as words (not, for example, «металлизированная плёнка»).
const metals = new Set([
  'металл', 'металла', 'металлы', 'металлов',
  'сталь', 'стали', 'железо', 'железа', 'чугун', 'чугуна',
  'бронза', 'бронзы', 'латунь', 'латуни', 'медь', 'меди',
  'алюминий', 'алюминия', 'серебро', 'серебра', 'золото', 'золота',
  'титан', 'титана', 'цинк', 'цинка', 'никель', 'никеля',
  'олово', 'олова', 'свинец', 'свинца'
])
const imitation = new Set(['под', 'цвета', 'имитация', 'имитации'])

function isMetalArtwork(artwork) {
  const words = key(artwork.medium).split(/[^а-яa-z]+/u)
  return words.some((word, i) => metals.has(word) && !imitation.has(words[i - 1]))
}

const collator = new Intl.Collator('ru')
const fields = {
  author: artwork => artwork.artist,
  kind: getArtworkKind,
  year: artwork => artwork.year
}

function valuesFor(artworks, readValue) {
  const values = artworks.map(readValue).filter(value => value != null && value !== '')
  return [...new Set(values.map(String))].sort(collator.compare)
}

export function getCatalogFilterOptions(artworks) {
  return {
    author: valuesFor(artworks, fields.author),
    kind: valuesFor(artworks, fields.kind),
    year: valuesFor(artworks, fields.year)
  }
}

export function getDesktopCatalogKindOptions(artworks) {
  const kinds = valuesFor(artworks, getArtworkKind).filter(kind =>
    kind !== UNKNOWN_ARTWORK_KIND && key(kind) !== key(METAL_FILTER))
  const sculptures = artworks.filter(artwork => getArtworkKind(artwork) === SCULPTURE_KIND)
  const options = sculptures.length && sculptures.every(isMetalArtwork)
    ? kinds.filter(kind => kind !== SCULPTURE_KIND)
    : kinds
  return artworks.some(isMetalArtwork) ? [...options, METAL_FILTER].sort(collator.compare) : options
}

export function filterCatalogArtworks(artworks, params = {}) {
  const selection = Object.entries(fields).map(([field, readValue]) => {
    const raw = typeof params?.get === 'function' ? params.get(field) : params?.[field]
    const value = raw == null ? '' : String(raw)
    if (field === 'kind' && value) {
      const kind = key(categoryAliases.get(key(value)) || value)
      if (kind === key(METAL_FILTER)) return isMetalArtwork
      return artwork => key(readValue(artwork)) === kind
    }
    return value ? artwork => String(readValue(artwork) ?? '') === value : () => true
  })
  return artworks.filter(artwork => selection.every(matches => matches(artwork)))
}
