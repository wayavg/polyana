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

// Exhibition relationships and editorial categories remain in code.
// The descriptive and purchase fields now come directly from Airtable.
const DETAILS_BY_SLUG = {
  'poliana-ilya-portfolio': { medium: AIRTABLE_ARTWORKS.find(w => w.slug === 'poliana-ilya-portfolio')?.medium || 'сталь' },
  'poliana-light': {
    ...NON_PLACES,
    category: 'ЖИВОПИСЬ',
    // Specific visual reading from the original image, and exhibition context
    // from the NON-PLACES catalogue. Editorial fields sit above the sync snapshot.
    editorial: {
      description:
        'Внизу слева сквозь красный проступает узкая белая полоса. Над ней тёмные перекладины ложатся крест-накрест, как строительные леса. Справа линии расходятся веером, и плоская решётка вдруг кажется глубокой.',
      alt: 'На красном поле пересекаются тёмные перекладины; внизу слева видна белая полоса',
      exhibitionText:
        'Light вошла в каталог персональной выставки Анны Гончаровой NON-PLACES. В «Поляне» живопись соседствовала с инсталляциями и видеоартом. Куратор Александра Зайцева выделила в этом маршруте три части: созерцание, вовлечение и замедление.'
    }
  },
  'poliana-the-room': NON_PLACES,
  'poliana-movement': NON_PLACES,
  'poliana-perspective': NON_PLACES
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
