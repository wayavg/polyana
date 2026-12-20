import exhibitionImage from '../../assets/images/non-places.jpg'
import circlesPlate from '../../assets/plates/circles.jpg'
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
  // The same reproduction at higher resolution: https://teodorus.art/catalog/art/mixed_media/kruzhochki/
  'poliana-circles': { detailImage: circlesPlate },
  // Works documented by «Поляна» in its public Telegram archive.
  'poliana-shalashov-futuroarkhaika': { source: 'https://t.me/b12b12b12b12b12/716?single', editorial: { alt: "Скульптурный объект с неровными фрагментами застывшей стали и шлака на стальном пруте" } },
  'poliana-gorbunov-poberezhye': { source: 'https://t.me/b12b12b12b12b12/727?single', editorial: { alt: "Панель с неровным краем и рисунком, закреплённая на выставочной стене" } },
  'poliana-bakulev-veter-gazeta': { source: 'https://t.me/b12b12b12b12b12/714', editorial: { alt: "Абстрактный рисунок с диагональными полосами и коричневыми следами на бумаге" } },
  'poliana-shulgin-tsvety-v-slovakh': { source: 'https://t.me/b12b12b12b12b12/672', editorial: { alt: "Лист блокнота с веточкой, рукописными датами и красной печатью" } },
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
        'Light вошла в каталог персональной выставки Анны Гончаровой NON-PLACES. В «Поляне» живопись соседствовала с инсталляциями и видеоартом. Куратор Александра Зайцева выделила в этом маршруте три части: созерцание, вовлечение и замедление.',
      margins: {
        opening: [
          'свет проступает раньше, чем становятся видны стены.',
          'ещё шаг — и привычное место уже выглядит иначе.'
        ],
        reading: [
          'издалека — просто красное поле.',
          'вблизи заметно, как одна линия прерывает другую.',
          'взгляд возвращается к белой полосе у самого края.'
        ],
        related: [
          'можно проследить одну линию до края картины,',
          'а потом посмотреть, где она продолжается в следующей.'
        ]
      }
    }
  },
  'poliana-the-room': NON_PLACES,
  'poliana-movement': NON_PLACES,
  'poliana-perspective': NON_PLACES,
  // Author portfolios (Уварова, p. 23; Шульгин, p. 26; Шалашов, p. 23).
  // Image descriptions refer to the displayed reproductions, not artist intent.
  'poliana-kak-lidka': {
    editorial: {
      description:
        'На почти пустом листе стоит девочка в зелёной кофте с красными цветами. Кофта написана цветом, а руки и ноги обозначены лёгким контуром. Над фигурой — короткая рукописная строка.',
      alt: 'Рисунок девочки в зелёной кофте с красными цветами'
    }
  },
  'poliana-polina-when-alone': {
    medium: 'бумага, тушь, акварель',
    dimensions: '20 × 29 см'
  },
  'poliana-krasnaya': {
    editorial: {
      description:
        'На красном фоне, почти в тон раме, разложены веточка, отдельный лист и бумажные фрагменты. Они не складываются в букет: большую часть поверхности оставили открытой, и между ними проступает красное поле.',
      alt: 'Коллаж из фрагментов растений и бумаги на красном планшете в красной раме'
    }
  },
  'poliana-anima': {
    editorial: {
      description:
        'Тонкие опоры держат широкие изогнутые металлические формы. Этот объект Илья Шалашов выковал из стали и меди в 2019 году. Саму серию «АНИМА» впервые показали годом раньше на выставке «Метабионика».',
      alt: 'Кованый объект с изогнутыми металлическими формами на тонких опорах'
    }
  },
  // These two reproductions are the examples named in Polyana’s account
  // of Gorbunov’s «Редактура» (ABOUT_TEAM).
  'poliana-gorbunov-fabrika-road': { eventId: 'redaktura' },
  'poliana-gorbunov-fabrika-winter': { eventId: 'redaktura' }
}

export const ARTWORKS = [...AIRTABLE_ARTWORKS]
  .sort((a, b) => a.order - b.order)
  .map((artwork) => ({
    ...artwork,
    ...DETAILS_BY_SLUG[artwork.slug],
    catalogOnly: artwork.availability === 'Не предлагается к приобретению' || artwork.availability === 'Возможность приобретения не подтверждена',
    id: artwork.slug.replace(/^poliana-/, ''),
    artistId: ARTISTS.find((artist) => artist.name === artwork.artist)?.id,
    image: IMAGE_BY_SLUG[artwork.slug]
  }))

export const ARTWORK_LIGHT = ARTWORKS.find((artwork) => artwork.slug === 'poliana-light')
export const RELATED_ARTWORKS = ARTWORKS.filter(
  (artwork) => artwork.eventId === 'non-places' && artwork.slug !== ARTWORK_LIGHT?.slug
)
