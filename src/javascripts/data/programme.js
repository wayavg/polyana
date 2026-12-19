import { EVENTS } from './events.js'
import zemlyanichnayaCover from '../../assets/images/zemlyanichnaya-polyana-vernissage.webp'
const archive = [
  { id: 'redaktura', title: 'Редактура', type: 'выставка', artistName: 'Владимир Горбунов', dates: '26 октября — 2 ноября 2025' },
  { id: 'album', title: 'Альбом', type: 'выставка-диалог', artistName: 'Полина Уварова и Дарья Иукканен', participantIds:['polina-uvarova'], curator: 'Александра Зайцева', dates: '20 апреля — 18 мая 2025' },
  { id: 'devyatyi-tsvet', title: 'Девятый цвет', type:'выставка', dates:'23 сентября — 23 октября 2025' },
  { id: 'sdayotsya-komnata', title:'Сдаётся комната', type:'персональная выставка', dates:'14 — 31 августа 2025' },
  { id:'raskopki', title:'Раскопки напряжения', type:'выставка', dates:'22 июля — 10 августа 2025' },
  { id:'catharsis', title:'CATHARSIS', type:'групповая выставка', dates:'24 мая — 27 июня 2025' },
  { id:'zemlyanichnaya-polyana', title:'Земляничная поляна', type:'групповая выставка', curator:'Антон Шульгин', dates:'открытие 6 марта 2025',
    image: zemlyanichnayaCover, imageAlt: 'Скульптуры на настенных полках на выставке «Земляничная поляна»',
    description:'Выставка открыла новый этап истории объединения: после Б-12 команда продолжила работу под именем «Поляна».' }
]
export const PROGRAMME = [...EVENTS.map(e => ({ ...e, state: e.id === 'non-places' ? 'current' : 'upcoming' })),
  ...archive.map(e => ({ ...e, state:'past', statusLabel:'из архива' }))]
export const EVENT_STATES = { current:'Сейчас', upcoming:'Скоро', past:'Архив' }
export const programmeLabel = e => e.prototypeStatusLabel || e.statusLabel
