import exhibitionImage from '../../assets/images/non-places.jpg'
import { ARTISTS } from './artists.js'
import AIRTABLE_ARTWORKS from './artworks.json'

// The filename stem is the Airtable Slug without "poliana-". Webpack emits
// content-hashed URLs for existing and newly added artworks automatically.
const imageFiles = require.context('../../assets/images', false, /\.(png|jpe?g|gif|webp|avif)$/i)
const IMAGE_BY_SLUG = Object.fromEntries(
  imageFiles.keys().map((file) => [
    'poliana-' + file.replace(/^\.\//, '').replace(/\.[^.]+$/, ''),
    imageFiles(file)
  ])
)

const NON_PLACES = {
  eventId: 'non-places',
  exhibition: 'NON-PLACES',
  exhibitionYear: '2026',
  exhibitionImage
}

// Retain previously established catalogue details that aren't in Airtable yet.
const DETAILS_BY_SLUG = {
  'poliana-light': {
    ...NON_PLACES,
    category: 'ЖИВОПИСЬ',
    dimensions: '70 × 45 см',
    price: 37000,
    currency: 'RUB',
    availability: 'Наличие и условия уточняются',
    description: 'Light — живописная работа Анны Гончаровой, созданная в 2025 году. Произведение представлено в каталоге персональной выставки NON-PLACES, проходившей в «Поляне» в 2026 году.'
  },
  'poliana-the-room': { ...NON_PLACES, dimensions: '80 × 80 см' },
  'poliana-movement': { ...NON_PLACES, dimensions: '80 × 120 см' },
  'poliana-perspective': { ...NON_PLACES, dimensions: '85 × 100 см' },
  'poliana-transition': { price: 100000, currency: 'RUB' }
}

export const ARTWORKS = [...AIRTABLE_ARTWORKS]
  .sort((a, b) => a.order - b.order)
  .map((artwork) => ({
    ...artwork,
    ...DETAILS_BY_SLUG[artwork.slug],
    id: artwork.slug.replace(/^poliana-/, ''),
    artistId: ARTISTS.find((artist) => artist.name === artwork.artist)?.id,
    image: IMAGE_BY_SLUG[artwork.slug]
  }))

export const ARTWORK_LIGHT = ARTWORKS.find((artwork) => artwork.slug === 'poliana-light')
export const RELATED_ARTWORKS = ARTWORKS.filter(
  (artwork) => artwork.eventId === 'non-places' && artwork.slug !== ARTWORK_LIGHT?.slug
)
