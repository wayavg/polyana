import { readFile, readdir, rename, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const OUTPUT = resolve(ROOT, 'src/javascripts/data/artworks.json')
const IMAGE_DIR = resolve(ROOT, 'src/assets/images')

// Stable IDs from the Polyana "Работы" table. Only these public catalogue
// fields are requested and written; attachment URLs and credentials never enter the bundle.
const BASE_ID = 'appHhhPsZNHAHPrtQ'
const TABLE_ID = 'tblPSTCBykiOakkzD'
export const FIELDS = {
  title: 'fldHxCSjpXy02Uz0l',
  artist: 'fld07fxIX99f4xVp1',
  year: 'fld2Y2nTN4GtKMpQn',
  medium: 'fldfPzDxGyYccCwRP',
  slug: 'fldJpMZ07mXIMBJh7',
  order: 'fld3ZeZNEsPywbdzW',
  description: 'fldhJkG5MkUgntNL3',
  dimensions: 'fldsUU3uU4LfWNPRW',
  price: 'fldoco3ScxmWmWRcY',
  availability: 'fldObrNIEBSlFZo1X',
  isDemo: 'fldYnfv4yot6AENP1'
}

export async function fetchRecords(token, fetchPage = fetch) {
  const records = []
  const offsets = new Set()
  let offset

  do {
    const url = new URL(`https://api.airtable.com/v0/${BASE_ID}/${TABLE_ID}`)
    url.searchParams.set('returnFieldsByFieldId', 'true')
    url.searchParams.set('pageSize', '100')
    for (const fieldId of Object.values(FIELDS)) url.searchParams.append('fields[]', fieldId)
    if (offset) url.searchParams.set('offset', offset)

    const response = await fetchPage(url, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: 'error',
      signal: AbortSignal.timeout(20000)
    })
    // Do not log request headers, response bodies, or tokens.
    if (!response.ok) throw new Error(`Airtable API: HTTP ${response.status}`)
    const body = await response.json()
    if (!Array.isArray(body.records)) throw new Error('Invalid Airtable response')
    records.push(...body.records)
    offset = body.offset
    if (offset !== undefined) {
      if (typeof offset !== 'string' || !offset || offsets.has(offset)) {
        throw new Error('Invalid or repeated Airtable pagination offset')
      }
      offsets.add(offset)
    }
  } while (offset)
  return records
}

function text(value, field, recordId, required = false) {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (!required && (value === undefined || value === null || (typeof value === 'string' && !value.trim()))) return undefined
  throw new Error(`Record ${recordId}: invalid or missing "${field}"`)
}

export function normalizeRecords(records, imageFiles) {
  if (!records.length) throw new Error('Airtable catalogue is empty; refusing to publish')
  const seen = new Set()
  const imageStems = new Map()
  for (const file of imageFiles) {
    if (!/\.(png|jpe?g|gif|webp|avif)$/i.test(file)) continue
    const stem = file.replace(/\.[^.]+$/, '')
    imageStems.set(stem, (imageStems.get(stem) || 0) + 1)
  }

  return records.map(({ id, fields = {} }) => {
    const title = text(fields[FIELDS.title], 'Название', id, true)
    const artist = text(fields[FIELDS.artist], 'Художник', id, true)
    const slug = text(fields[FIELDS.slug], 'Slug', id, true)
    const medium = text(fields[FIELDS.medium], 'Материал', id)
    const yearValue = fields[FIELDS.year]
    const order = fields[FIELDS.order]
    const description = text(fields[FIELDS.description], 'Описание', id)
    const dimensions = text(fields[FIELDS.dimensions], 'Размер', id)
    const availability = text(fields[FIELDS.availability], 'Доступность', id)
    const priceValue = fields[FIELDS.price]
    const isDemo = fields[FIELDS.isDemo] === true
    let price
    if (priceValue !== undefined && priceValue !== null && priceValue !== '') {
      if (!Number.isSafeInteger(priceValue) || priceValue < 0) {
        throw new Error(`Record ${id}: invalid "Цена, ₽"`)
      }
      price = priceValue
    }

    if (!/^poliana-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Record ${id}: Slug must use poliana-<filename-stem>`)
    }
    if (seen.has(slug)) throw new Error(`Duplicate Slug: ${slug}`)
    seen.add(slug)
    if (imageStems.get(slug.slice('poliana-'.length)) !== 1) {
      throw new Error(`Missing or ambiguous image for ${slug} in src/assets/images`)
    }
    if (!Number.isSafeInteger(order) || order < 1) {
      throw new Error(`Record ${id}: invalid or missing "Порядок"`)
    }
    let year
    if (yearValue !== undefined && yearValue !== null && yearValue !== '') {
      if (!Number.isSafeInteger(yearValue)) throw new Error(`Record ${id}: invalid "Год"`)
      year = String(yearValue)
    }

    return {
      title, artist, ...(year && { year }), ...(medium && { medium }), slug, order,
      ...(description && { description }),
      ...(dimensions && { dimensions }),
      ...(price !== undefined && { price }),
      ...(availability && { availability }),
      ...(isDemo && { isDemo })
    }
  }).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
}

async function main() {
  const token = process.env.AIRTABLE_TOKEN?.trim()
  if (!token) {
    if (process.argv.includes('--allow-missing-token')) {
      const snapshot = JSON.parse(await readFile(OUTPUT, 'utf8'))
      console.warn(`AIRTABLE_TOKEN is not configured; using the committed ${snapshot.length}-work snapshot.`)
      return
    }
    throw new Error('Configure the repository Actions secret AIRTABLE_TOKEN before synchronizing.')
  }
  const records = await fetchRecords(token)
  const artworks = normalizeRecords(records, await readdir(IMAGE_DIR))
  const tempFile = OUTPUT + '.tmp'
  await writeFile(tempFile, JSON.stringify(artworks, null, 2) + '\n', 'utf8')
  await rename(tempFile, OUTPUT)
  console.log(`Synchronized ${artworks.length} artworks from Airtable.`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`Artwork sync failed: ${error.message}`)
    process.exitCode = 1
  })
}
