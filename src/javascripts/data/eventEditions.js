import { ARTISTS } from './artists.js'
import { ARTWORKS } from './artworks.js'
import { ABOUT_PROJECTS } from './about.js'
import { SPACE } from './space.js'
import { ARCHIVE_MATERIALS } from './archiveMaterials.js'
import hall from '../../assets/images/non-places-hall.webp'
import fragment from '../../assets/images/non-places-fragment.webp'
import passage from '../../assets/images/non-places-passage.webp'
import curator from '../../assets/images/team-portraits/alexandra-zaitseva.webp'

const viewing = ['4–6 февраля', '18:00–21:00', 'часы экспозиции', 'Вход свободный']
const closing = ['7 февраля', '19:00–22:00', 'финисаж', 'Перформанс Анны Гончаровой']

const exhibitionEditions = {
  'non-places': {
    showCatalogueLink: false,
    lead: 'NON-PLACES — выставка о переходе в неизвестность.',
    stages: [
      ['созерцание', 'В живописи угадываются стены, проёмы и перекрытия, но знакомого интерьера нет. Взгляд то уходит вглубь, то возвращается к холсту.'],
      ['вовлечение', 'Ткань и детали инсталляции меняют то, как виден зал. Сделаешь несколько шагов, и те же линии открываются с другой стороны.'],
      ['замедление', 'Видеоарт предлагает задержаться и заметить перемены, которые легко пропустить на ходу. Неопределённости можно дать время.']
    ],
    venue: SPACE,
    visit: [viewing, closing],
    programme: [
      ['24 января', '19:00', 'вернисаж', 'DJ Yasenovskaya и Saintnuit'],
      ['25 января', '18:00', 'экскурсия', 'С Анной Гончаровой'],
      viewing, closing
    ],
    people: [
      { name: 'Анна Гончарова', artistId: 'anna-goncharova', role: 'художница', linkLabel: 'к художнице',
        copy: 'Автор выставки и представленных произведений. В проекте соединяются живопись, инсталляции и видеоарт.' },
      { name: 'Александра Зайцева', role: 'куратор', portrait: curator, portraitSize: [960, 1200],
        copy: 'Куратор выставки и автор оригинального кураторского текста NON-PLACES.' }
    ],
    essay: {
      paragraphs: [
        'В центре выставки — опыт порога. Привычные формы уже исчезли, а новые ещё не сложились. От прошлого остаются следы, но они не подсказывают, что будет дальше.',
        'Абстрактные формы и архитектурные мотивы дают этому состоянию очертания. Затем в работу включаются материальные следы: они напоминают о незавершённых действиях, потерях и находках.',
        'Выставка не предлагает выхода из неопределённости. В финале она замедляет взгляд и возвращает внимание к тому, что происходит сейчас.'
      ],
      href: 'https://t.me/b12b12b12b12b12/603'
    },
    artworkIds: ['light', 'the-room', 'movement', 'perspective'],
    // Exhibition photographs: tiktinerr.
    photos: [
      { src: hall, width: 1400, height: 933, alt: 'Зал с экраном и свисающими полосами ткани' },
      { src: fragment, width: 933, height: 1400, alt: 'Работы на стене за полосами ткани' },
      { src: passage, width: 933, height: 1400, alt: 'Проём со светом в пространстве выставки' }
    ],
    ink: [
      'знакомый проём, непривычный свет. уже не так ясно, где заканчивается комната.',
      'пустота между знакомыми формами. дать взгляду время освоиться.',
      'прежняя форма уже исчезла. новая ещё не определилась. задержаться на пороге чуть дольше.',
      'следы от креплений, ткань, пустые углы. пространство тоже участвует в выставке.',
      'приблизиться, чтобы увидеть поверхность. отойти, чтобы увидеть её в пространстве.',
      'прошлое остаётся в следах. настоящее не обязательно подводит итог.',
      'один и тот же зал. несколько способов войти в него.',
      'свет проступает за тканью. знакомый зал уже выглядит иначе.'
    ]
  },
  paradise: {
    coverAlt: 'Обложка проекта «я живу в раю»',
    artistRole: 'художница',
    lead: 'Проект Анны Хомутовой о личном пространстве в коммунальной квартире. Ремонт здесь становится способом действовать и менять то место, в котором живёшь.',
    people: [
      { name: 'Анна Хомутова', role: 'художница' },
      { name: 'Кристина Сергеева', role: 'куратор' }
    ]
  },
  // Archive essays are original summaries of the Polyana portfolio (pp. 6–12).
  // Raskopki documentation: https://t.me/b12b12b12b12b12/361
  redaktura: {
    lead: "Владимир Горбунов предложил детям дорисовать его картины.",
    leadContinuation: "Он не стал исправлять их рисунки и оставил их частью живописи. Так привычный пейзаж стал местом встречи двух способов смотреть и рисовать.",
    type: 'персональная выставка',
    people: [{ name: 'Владимир Горбунов', artistId: 'vladimir-gorbunov', role: 'художник', linkLabel: 'к художнику' }]
  },
  album: {
    lead: "Полина Уварова и Дарья Иукканен взяли за основу гербарий Архангельской области из архива МГУ «Ноев ковчег».",
    leadContinuation: "Керамика отсылает к гербарному листу, металл повторяет очертания засушенных растений. Вместе они складываются в альбом, который можно рассматривать не только на бумаге.",
    artistRole: 'художницы',
    people: [
      { name: 'Полина Уварова', artistId: 'polina-uvarova', role: 'художница', linkLabel: 'к художнице' },
      { name: 'Дарья Иукканен', role: 'художница' },
      { name: 'Александра Зайцева', role: 'куратор' }
    ]
  },
  // Verified against the project's exhibition prototype and the
  // original «Девятый цвет» poster. Only that poster gives a visit time.
  'devyatyi-tsvet': {
    lead: "Кураторы объединения «Кружок» предложили участникам восемь цветов, описанных через образы: например, цвет свинцового неба или подгоревшего хлеба.",
    leadContinuation: "Девятым стал собственный цвет каждого художника, связанный с его памятью и опытом. Среди работ были «Тронный зал» Даниила Иванова и «Детский лепет» Софьи Илюшиной.",
    coverAlt: 'Афиша выставки «Девятый цвет» из портфолио «Поляны»',
    poster: true,
    archiveLink: 'https://t.me/b12b12b12b12b12/480',
    venue: SPACE,
    visit: [['23 сентября', '19:00', 'открытие']],
    people: [
      { name: '«Кружок»', role: 'арт-объединение' },
      { name: 'Михаил Першко', role: 'куратор' },
      { name: 'Милена Стрелкова', role: 'куратор' }
    ]
  },
  'sdayotsya-komnata': {
    lead: "Антон Батанов населил воображаемую коммунальную квартиру растительными гибридами. Рисунки, объекты и инсталляции складываются в общую среду.",
    leadContinuation: "Человек здесь не единственный хозяин, а один из соседей, которому ещё предстоит договориться с остальными. В серии «Связи» ветвящиеся формы напоминают корни и сосуды.",
    artistName: 'Антон Батанов',
    curator: 'Александра Зайцева',
    people: [
      { name: 'Антон Батанов', role: 'художник' },
      { name: 'Александра Зайцева', role: 'куратор' }
    ]
  },
  raskopki: {
    lead: "На своей первой персональной выставке Полина Шумкова связала электрическое напряжение, музыкальное ожидание и усилие, которое нужно, чтобы заставить предмет звучать. Во время «тихого джема» посетители вместе играли на звучащих объектах художницы.",
    leadContinuation: "В зале были керамические колокольчики «Фурин-фуга». Работу «Эмоциональные качели», сделанную вместе с Александрой Михайловой, показали в документации.",
    artistName: 'Полина Шумкова',
    artistRole: 'художница',
    curator: 'Александра Понкратова',
    people: [
      { name: 'Полина Шумкова', role: 'художница' },
      { name: 'Александра Понкратова', role: 'куратор' }
    ]
  },
  catharsis: {
    lead: "Графика, живопись и инсталляции показывали разные способы пережить и выразить сильное чувство.",
    leadContinuation: "К работам художники добавили личные истории. Вместе произведения и тексты читались как коллективный дневник.",
    curator: 'Александра Зайцева',
    people: [{ name: 'Александра Зайцева', role: 'куратор' }]
  },
  'zemlyanichnaya-polyana': {
    lead: "Этой выставкой открылся новый этап «Поляны». Куратор Антон Шульгин предложил смотреть не только на готовые вещи, но и на то, что происходит между художниками, зрителями и самой мастерской.",
    leadContinuation: "Илья Шалашов показал здесь новые кованые объекты из серии «Зёрна».",
    dates: '6 марта — 6 апреля 2025',
    peopleHeading: 'некоторые участники',
    people: [
      { name: 'Илья Шалашов', artistId: 'ilya-shalashov', role: 'художник' },
      { name: 'Полина Уварова', artistId: 'polina-uvarova', role: 'художница' },
      { name: 'Антон Шульгин', artistId: 'anton-shulgin', role: 'художник и куратор' },
      { name: 'Владимир Горбунов', artistId: 'vladimir-gorbunov', role: 'художник' },
      { name: 'Николай Бакулев', artistId: 'nikolai-bakulev', role: 'художник' },
      { name: 'Иван Мач', role: 'участник' },
      { name: 'Катерина Веселовская', role: 'участница' },
      { name: 'Autonomous Matter', role: 'объединение' }
    ]
  }
}

export function getEventEdition(event) {
  const page = exhibitionEditions[event.id] || {}
  const archived = ARCHIVE_MATERIALS[event.id]
  const lead = page.lead || ABOUT_PROJECTS.find(project => project.id === event.id)?.copy || event.description
  const image = event.image || event.archiveCover
  const artworkIds = page.artworkIds
  const people = page.people || [event.artistName && { name: event.artistName }, event.curator && { name: event.curator, role: 'куратор' }].filter(Boolean)
  const artist = ARTISTS.find(item => item.id === event.artistId)
  const catalogWorks = artworkIds ? artworkIds.map(id => ARTWORKS.find(work => work.id === id)).filter(Boolean)
    : ARTWORKS.filter(work => work.eventId === event.id)
  const works = [...catalogWorks, ...(archived?.works || [])]
  const photos = page.photos || archived?.photos || []
  return {
    ...page,
    lead,
    event: {
      ...event,
      type: page.type || event.type,
      dates: page.dates || event.dates,
      curator: page.curator || event.curator,
      artistName: page.artistName || event.artistName,
      artistRole: page.artistRole || event.artistRole,
      image,
      imageAlt: page.coverAlt || event.imageAlt || (image ? 'Архивное изображение выставки «' + event.title + '»' : undefined)
    },
    artist,
    people,
    works,
    photos,
    programme: page.programme || [],
    visit: page.visit || [],
    ink: page.ink || {
      0: [event.title, page.type || event.type, page.dates || event.dates].filter(Boolean).join(' · ').toLocaleLowerCase('ru'),
      1: works.length ? works.map(work => '«' + work.title + '»').join(' · ').toLocaleLowerCase('ru') : undefined,
      2: [lead, page.leadContinuation].filter(Boolean).join(' ').toLocaleLowerCase('ru'),
      3: photos.length ? ('экспозиция · ' + event.title).toLocaleLowerCase('ru') : undefined,
      4: people.map(person => person.name).join(' · ').toLocaleLowerCase('ru')
    }
  }
}
