import lightImage from '../../assets/images/light.png'
import transitionImage from '../../assets/images/transition.png'
import vaseLeftImage from '../../assets/images/vase-left.png'
import theRoomImage from '../../assets/images/the-room.jpg'
import circlesImage from '../../assets/images/circles.png'
import movementImage from '../../assets/images/movement.png'
import forDSImage from '../../assets/images/for-d-s.png'
import perspectiveImage from '../../assets/images/perspective.png'
import distanceImage from '../../assets/images/distance.png'
import vaseImage from '../../assets/images/vase.png'
import ilyaPortfolioImage from '../../assets/images/ilya-portfolio.png'
import polinaWhenAloneImage from '../../assets/images/polina-when-alone.png'
import exhibitionImage from '../../assets/images/non-places.jpg'
import { ARTISTS } from './artists.js'

// Match the Airtable Slug, not the legacy "Локальный путь к фото".
// Webpack imports supply the correct hashed asset URL at build time.
const IMAGE_BY_SLUG = {
  'poliana-light': lightImage,
  'poliana-transition': transitionImage,
  'poliana-vase-left': vaseLeftImage,
  'poliana-the-room': theRoomImage,
  'poliana-circles': circlesImage,
  'poliana-movement': movementImage,
  'poliana-for-d-s': forDSImage,
  'poliana-perspective': perspectiveImage,
  'poliana-distance': distanceImage,
  'poliana-vase': vaseImage,
  'poliana-ilya-portfolio': ilyaPortfolioImage,
  'poliana-polina-when-alone': polinaWhenAloneImage
}

// Snapshot of the 12 records in Airtable's "Работы" table, ordered by "Порядок".
// Keep the full Airtable slug separate from the existing public route ID.
const AIRTABLE_ARTWORKS = [
  {
    title: 'Light',
    artist: 'Анна Гончарова',
    year: '2025',
    medium: 'холст, масло',
    slug: 'poliana-light',
    order: 1
  },
  {
    title: 'Переходные состояния',
    artist: 'Илья Шалашов',
    year: '2023',
    medium: 'сталь',
    slug: 'poliana-transition',
    order: 2
  },
  {
    title: 'Ваза',
    artist: 'Полина Уварова',
    year: '2024',
    medium: 'кембрийская глина, ангобы, глазурь',
    slug: 'poliana-vase-left',
    order: 3
  },
  {
    title: 'The room',
    artist: 'Анна Гончарова',
    year: '2025',
    medium: 'холст, масло',
    slug: 'poliana-the-room',
    order: 4
  },
  {
    title: 'Кружочки',
    artist: 'Антон Шульгин',
    year: '2020',
    medium: 'коллаж',
    slug: 'poliana-circles',
    order: 5
  },
  {
    title: 'Movement',
    artist: 'Анна Гончарова',
    year: '2025',
    medium: 'баннерная ткань, масло, акрил',
    slug: 'poliana-movement',
    order: 6
  },
  {
    title: 'Дед Сергей',
    artist: 'Владимир Горбунов',
    year: '2010',
    medium: 'графика',
    slug: 'poliana-for-d-s',
    order: 7
  },
  {
    title: 'Perspective',
    artist: 'Анна Гончарова',
    year: '2025',
    medium: 'холст, масло',
    slug: 'poliana-perspective',
    order: 8
  },
  {
    title: 'Проявления',
    artist: 'Илья Шалашов',
    year: '2018',
    medium: 'графика',
    slug: 'poliana-distance',
    order: 9
  },
  {
    title: 'Ваза',
    artist: 'Полина Уварова',
    year: '2024',
    medium: 'керамика',
    slug: 'poliana-vase',
    order: 10
  },
  {
    title: 'Зерна',
    artist: 'Илья Шалашов',
    year: '2025',
    slug: 'poliana-ilya-portfolio',
    order: 11
  },
  {
    title: 'Когда одна',
    artist: 'Полина Уварова',
    year: '2024',
    slug: 'poliana-polina-when-alone',
    order: 12
  }
]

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
  (artwork) => artwork.eventId === 'non-places' && artwork.id !== ARTWORK_LIGHT.id
)
