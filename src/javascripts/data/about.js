import ilyaShalashov from '../../assets/images/team-portraits/ilya-shalashov.webp'
import antonShulgin from '../../assets/images/team-portraits/anton-shulgin.webp'
import alexandraStepanova from '../../assets/images/team-portraits/alexandra-stepanova.webp'
import alexandraZaitseva from '../../assets/images/team-portraits/alexandra-zaitseva.webp'
import anastasiaStepanova from '../../assets/images/team-portraits/anastasia-stepanova.webp'
import nikolaiBakulev from '../../assets/images/team-portraits/nikolai-bakulev.webp'
import vladimirGorbunov from '../../assets/images/team-portraits/vladimir-gorbunov.webp'

// Editorial copy from the approved T04 wireframe, the project’s Notion and
// «Портфолио Поляна». The past locations belong to the historical timeline.
export const ABOUT_TIMELINE = [
  {
    year: '2021', label: 'Начало Б-12',
    text: 'В сентябре по инициативе Ильи Шалашова в небольшой комнате на Биржевой линии, 12 прошла первая выставка. За ней последовали персональные выставки. Художники следили за работой друг друга, и каждый новый показ влиял на следующий.'
  },
  {
    year: '2023', label: 'Последняя выставка на Биржевой',
    text: 'За два года в Б-12 прошло 17 выставок. Среди проектов 2023 года была «ВИРА» объединения Autonomous Matter. Последняя выставка на Биржевой прошла осенью. К идее независимой площадки вернулись уже по другому адресу.'
  },
  {
    year: '2025', label: 'Начало «Поляны»', event: 'zemlyanichnaya-polyana',
    text: '6 марта в мастерской Ильи Шалашова в переулке Каховского открылась групповая выставка «Земляничная поляна». Куратор Антон Шульгин предложил смотреть не только на готовые работы, но и на то, как художники взаимодействуют друг с другом, со зрителями и с пространством.',
    continuation: 'Выставка шла до 6 апреля. Свои работы показали двенадцать художников, среди них Иван Мач, Катерина Веселовская и Полина Уварова. В проекте участвовало и объединение Autonomous Matter, которое уже выставлялось на Биржевой.'
  }
]

export const ABOUT_TEAM = [
  { name: 'Илья Шалашов', portrait: ilyaShalashov, artist: 'ilya-shalashov', role: 'Основатель, художник', project: 'Инициировал Б-12. Работает с металлом и графикой.' },
  { name: 'Антон Шульгин', portrait: antonShulgin, artist: 'anton-shulgin', role: 'Сооснователь, художник, куратор', project: 'Курировал выставку «Земляничная поляна».' },
  { name: 'Александра Степанова', portrait: alexandraStepanova, role: 'Соосновательница, главный редактор, художница', project: 'Участвует в редакционной работе объединения.' },
  { name: 'Александра Зайцева', portrait: alexandraZaitseva, role: 'Соосновательница, куратор, менеджер проектов', project: 'Курировала «Альбом», CATHARSIS и NON-PLACES.' },
  { name: 'Анастасия Степанова', portrait: anastasiaStepanova, role: 'Соосновательница, организатор киноклуба, редактор', project: 'Занимается кинопрограммой и показами.' },
  { name: 'Николай Бакулев', portrait: nikolaiBakulev, artist: 'nikolai-bakulev', role: 'Сооснователь, художник, поэт', project: 'В художественной практике соединяет слово и образ.' },
  { name: 'Владимир Горбунов', portrait: vladimirGorbunov, artist: 'vladimir-gorbunov', role: 'Художник, сооснователь киноклуба', project: 'Вёл показы и представил персональную выставку «Редактура».' }
]

export const ABOUT_FILMS = [
  { name: '«Северяне»', date: '23 марта 2025', datetime: '2025-03-23' },
  { name: '«Империя»', date: '6 апреля 2025', datetime: '2025-04-06' },
  { name: '«Шедевр»', date: '19 апреля 2025', datetime: '2025-04-19' }
]

export const ABOUT_PROJECTS = [
  {
    id: 'zemlyanichnaya-polyana', title: 'Земляничная поляна', label: 'Групповая выставка · открылась 6 марта 2025',
    copy: 'Выставка открыла новый этап объединения. В ней участвовали Илья Шалашов, Полина Уварова, Антон Шульгин, Владимир Горбунов и Николай Бакулев. Куратор — Антон Шульгин.'
  },
  {
    id: 'album', title: 'Альбом', label: 'Выставка-диалог · 2025',
    copy: 'Полина Уварова и Дарья Иукканен по-разному прочитали один источник — гербарий северной флоры. Куратор — Александра Зайцева.'
  },
  {
    id: 'raskopki', title: 'Раскопки напряжения', label: 'Выставка · 2025',
    copy: 'Полина Шумкова исследовала, как связаны физическое, звуковое и человеческое напряжение. Один из вопросов выставки — как извлекается звук из металла. Куратор — Александра Понкратова.'
  },
  {
    id: 'redaktura', title: 'Редактура', label: 'Персональная выставка · 2025',
    copy: 'Владимир Горбунов сталкивает академический рисунок с детской непосредственностью и пересматривает привычные правила изображения.'
  }
]
