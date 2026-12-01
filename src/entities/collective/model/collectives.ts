import { ph } from '@shared/lib'
import type { Collective } from './types'

// Демокаталог: вымышленные объединения и участники.
export const collectives: Collective[] = [
  { slug: 'signal', name: 'Сигнал', city: 'moscow', genres: ['electronic'], short: 'Ночные сеты, плотный грув и встречи на танцполе.', description: 'Объединение диджеев, которые исследуют хаус, техно и брейкбит. Собираем длинные b2b-сеты, приглашаем друзей за пульт и каждый раз выбираем новую площадку — от камерного бара до большой сцены.', members: ['NIKA', 'LOW FREQUENCY', 'MOTION'], photo: ph('dj', 0), gallery: [ph('dj', 1), ph('crowd', 2), ph('dj', 2), ph('crowd', 4), ph('crowd', 5), ph('dj', 3)], contacts: {} },
  { slug: 'volna', name: 'Волна', city: 'moscow', genres: ['electronic', 'pop'], short: 'Диско, хаус и музыка, под которую хочется остаться до утра.', description: 'Команда селекторов с любовью к диско, фанку и мелодичной электронике. Наши вечера начинаются с неспешных виниловых сетов и постепенно превращаются в общий танец.', members: ['LUNA', 'SLOW DANCE', 'YUKI'], photo: ph('crowd', 5), gallery: [ph('crowd', 6), ph('dj', 0), ph('crowd', 7)], contacts: {} },
  { slug: 'ritm', name: 'Ритм', city: 'moscow', genres: ['hiphop', 'electronic'], short: 'Ломаные ритмы, хип-хоп и неожиданные музыкальные пересечения.', description: 'Независимое объединение диджеев и битмейкеров. Соединяем хип-хоп, UK garage и басовую музыку в одной программе. Выступаем в барах и клубах, делаем совместные сеты и знакомим слушателей с новыми именами.', members: ['BEAT ROOM', 'KIRA', 'SIDE B'], photo: ph('hiphop', 1), gallery: [ph('hiphop', 2), ph('dj', 1), ph('crowd', 3)], contacts: {} },
  { slug: 'teply-zvuk', name: 'Тёплый звук', city: 'spb', genres: ['jazz', 'electronic'], short: 'Виниловые находки: от джаза и соула до глубокого хауса.', description: 'Петербургское объединение коллекционеров пластинок и диджеев. Любим небольшие пространства, внимательное прослушивание и танцы без спешки. В каждом сете — редкие записи и новые открытия.', members: ['SOUL SEARCH', 'MIRA'], photo: ph('dj', 2), gallery: [ph('dj', 0), ph('jazz', 1), ph('crowd', 8)], contacts: {} },
]

export const getCollective = (slug: string) => collectives.find(collective => collective.slug === slug)
