import exhibitionImage from '../../assets/images/non-places.jpg'

import { HOME_MEDIA } from './homeMedia.js'

export const EVENTS = [
  {
    id: 'non-places',
    title: 'NON-PLACES',
    type: 'персональная выставка',
    artistId: 'anna-goncharova',
    dates: '24 января — 7 февраля 2026',
    statusLabel: 'выставка завершена',
    prototypeStatusLabel: 'проходит сейчас',
    curator: 'Александра Зайцева',
    description: 'Живопись, инсталляции и видеоарт о состоянии перехода.',
    image: exhibitionImage,
    imageAlt: 'Документальная фотография экспозиции NON-PLACES'
  },
  { id: 'paradise', title: 'я живу в раю', type: 'персональная выставка', artistName: 'Анна Хомутова', dates: '24 января — 7 февраля 2027', statusLabel: 'откроется скоро', prototypeStatusLabel: 'откроется скоро', curator: 'Кристина Сергеева', description: 'Художественный проект об изменении личного пространства коммунальной квартиры.', image: HOME_MEDIA.paradisePhoto, imageAlt: 'Документальная фотография выставки «я живу в раю»' }
]
