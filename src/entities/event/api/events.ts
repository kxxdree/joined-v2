import { isoDay as day, ph } from '@shared/lib'
import lineupPoster from '@shared/assets/images/lineup-poster.jpg'
import { venues } from '@entities/venue/@x/event'
import type { EventItem } from '../model/types'

const standardTicket = (price: number, remainingTickets = 120) => ({ id: 'standard' as const, name: 'Стандарт', desc: 'Входной билет, танцпол / свободная рассадка', price, left: remainingTickets })
const vipTicket = (price: number, remainingTickets = 20) => ({ id: 'vip' as const, name: 'VIP', desc: 'Отдельная зона, приветственный коктейль, гардероб без очереди', price, left: remainingTickets })
const tableTicket = (price: number, remainingTickets = 8) => ({ id: 'table' as const, name: 'Столик на 4', desc: 'Столик у сцены, депозит включён в стоимость', price, left: remainingTickets })
// Афиши - готовые вертикальные картинки для соцсетей (9:16); в демо - реальная афиша и заглушки
const LINEUP_POSTER = '/posters/lineup.jpg'
const posterPhoto = (keywords: string, photoSeed: number) => ph(keywords, photoSeed, 720, 1280)
// Загруженные афиши используются повторно как иллюстрации демо-событий.
const demoPosters = Array.from({ length: 5 }, (_, i) => `/posters/lineup-${i + 1}.jpg`)

export const events: EventItem[] = [
  { id: 'e1', title: 'Jazz Night: Blue Note Trio', venue: 'red-velvet', artists: ['blue-note-trio'], genres: ['jazz'], date: day(0), time: '21:00', description: 'Три сета джазовых стандартов и новых композиций. Начало в 21:00, второй сет - в 22:30, джем-сейшн после полуночи.', photo: ph('jazz,piano', 401), posters: [LINEUP_POSTER, posterPhoto('jazz,piano', 601), posterPhoto('concert,stage', 602)], tickets: [standardTicket(800), vipTicket(2500), tableTicket(8000)] },
  { id: 'e2', title: 'Orange Sunset - презентация альбома', venue: 'garage-hall', artists: ['orange-sunset'], genres: ['indie', 'pop'], date: day(2), time: '20:00', description: 'Большой концерт в честь выхода альбома «Тёплый шум»: полная программа, новые аранжировки и специальные гости.', photo: ph('concert,lights', 402), posters: [LINEUP_POSTER, posterPhoto('concert,lights', 603)], tickets: [standardTicket(2200, 340), vipTicket(5500, 30)] },
  { id: 'e3', title: 'KINETIC Live', venue: 'neon-lounge', artists: ['kinetic'], genres: ['electronic'], date: day(3), time: '23:00', description: 'Четырёхчасовой live-сет на модульных синтезаторах с генеративными визуалами на панорамных окнах.', photo: ph('dj,lights', 403), posters: [posterPhoto('dj,lights', 604), LINEUP_POSTER], tickets: [standardTicket(1800), vipTicket(6000), tableTicket(25000, 4)] },
  { id: 'e4', title: 'Candlelight: Radiohead', venue: 'philharmonia-bar', artists: ['string-theory'], genres: ['classical'], date: day(4), time: '19:30', description: 'Хиты Radiohead в исполнении струнного квартета при свете сотен свечей.', photo: ph('candle,violin', 404), tickets: [standardTicket(2500, 40), vipTicket(4500, 10)] },
  { id: 'e5', title: 'Кавер-вечеринка: 90-е', venue: 'dubliner', artists: [], genres: ['rock', 'live'], date: day(5), time: '21:00', description: 'Кавер-бэнд играет главные рок-хиты 90-х: от Nirvana до «Сплина». Вход свободный до 20:00.', photo: ph('pub,band', 405), tickets: [standardTicket(500, 200), tableTicket(4000)] },
  { id: 'e6', title: 'Iron Wolves - «Стая» тур', venue: 'rock-n-roll-kazan', artists: ['iron-wolves', 'velvet-drive', 'delta-blues-band', 'orange-sunset'], genres: ['rock'], date: day(5), time: '20:00', description: 'Казанский хард-рок в родных стенах: полный сет и треки с нового альбома.', photo: ph('rock,concert', 406), tickets: [standardTicket(1200, 150), vipTicket(3000)] },
  { id: 'e7', title: 'Акустика на Рубинштейна', venue: 'fonarik', artists: ['orange-sunset'], genres: ['indie', 'live'], date: day(6), time: '20:30', description: 'Камерный акустический сет Orange Sunset в Петербурге. Всего 60 мест.', photo: ph('acoustic,guitar', 407), tickets: [standardTicket(1500, 60)] },
  { id: 'e8', title: 'Big Band Night', venue: 'jazz-philharmonic', artists: ['blue-note-trio'], genres: ['jazz'], date: day(6), time: '19:00', description: 'Биг-бенд и гости: свинг, бибоп и танцы между столиками.', photo: ph('bigband,jazz', 408), tickets: [standardTicket(1900), vipTicket(3500), tableTicket(10000)] },
  { id: 'e9', title: 'MC North & live band', venue: 'bass-cave', artists: ['mc-north'], genres: ['hiphop'], date: day(7), time: '22:00', description: 'Презентация альбома «Белые ночи» с живым составом.', photo: ph('hiphop,concert', 409), tickets: [standardTicket(1600, 250), vipTicket(4000)] },
  { id: 'e10', title: 'Techno Underground', venue: 'bass-cave', artists: ['kinetic'], genres: ['electronic'], date: day(9), time: '23:59', description: 'Всю ночь техно от резидентов и KINETIC в формате b2b.', photo: ph('techno,club', 410), tickets: [standardTicket(1200, 300)] },
  { id: 'e11', title: 'Delta Blues Band', venue: 'siberia-jazz', artists: ['delta-blues-band'], genres: ['blues'], date: day(10), time: '20:00', description: 'Вечер дельта-блюза: гармоника, слайд и истории из жизни блюзменов.', photo: ph('blues,harmonica', 411), tickets: [standardTicket(900), tableTicket(5000)] },
  { id: 'e12', title: 'Velvet Drive', venue: 'ural-sound', artists: ['velvet-drive'], genres: ['rock', 'indie'], date: day(11), time: '20:00', description: 'Уральский пост-панк: «Бетон» целиком и новые песни.', photo: ph('postpunk,stage', 412), tickets: [standardTicket(1300, 400), vipTicket(3200)] },
  { id: 'e13', title: 'Friday Jam Session', venue: 'red-velvet', artists: [], genres: ['jazz', 'live'], date: day(12), time: '23:00', description: 'Открытая джем-сессия: приходите послушать или выйти на сцену со своим инструментом.', photo: ph('jam,saxophone', 413), posters: [LINEUP_POSTER, LINEUP_POSTER], tickets: [standardTicket(500)] },
  { id: 'e14', title: 'Disco Sunset', venue: 'neon-lounge', artists: [], genres: ['electronic', 'pop'], date: day(13), time: '19:00', description: 'Диско и ню-диско на закате с видом на Сити.', photo: ph('disco,party', 414), tickets: [standardTicket(1500), tableTicket(18000, 6)] },
  { id: 'e15', title: 'Indie Weekend Fest', venue: 'garage-hall', artists: ['orange-sunset', 'velvet-drive'], genres: ['indie', 'rock'], date: day(19), time: '17:00', description: 'Однодневный фестиваль: 6 групп на одной сцене, фудкорт и маркет мерча.', photo: ph('festival,crowd', 415), tickets: [standardTicket(3200, 600), vipTicket(7500, 50)] },
  { id: 'e16', title: 'Bach & Bourbon', venue: 'philharmonia-bar', artists: ['string-theory'], genres: ['classical'], date: day(24), time: '20:00', description: 'Баховские сюиты и дегустация бурбонов от бренд-амбассадора.', photo: ph('cello,whiskey', 416), tickets: [standardTicket(3500, 30)] },
  // Воронеж и Липецк
  { id: 'e17', title: 'Чернозём - «Степь» тур', venue: 'voronezh-arena', artists: ['chernozem'], genres: ['rock', 'indie'], date: day(4), time: '20:00', description: 'Большой домашний концерт: альбом «Степь» целиком, новые песни и гости с соседних сцен.', photo: ph('rock,concert', 420), tickets: [standardTicket(1400, 400), vipTicket(3500)] },
  { id: 'e18', title: 'Jazz & Books', venue: 'platonov-bar', artists: [], genres: ['jazz', 'live'], date: day(6), time: '20:30', description: 'Джазовое трио и чтения любимой прозы между сетами. Камерный вечер на 50 гостей.', photo: ph('jazz,club', 421), tickets: [standardTicket(700, 50), tableTicket(4500)] },
  { id: 'e19', title: 'Чернозём: акустика', venue: 'platonov-bar', artists: ['chernozem'], genres: ['indie', 'live'], date: day(13), time: '21:00', description: 'Акустический сет без барабанов и усилителей - песни в новых аранжировках.', photo: ph('acoustic,guitar', 422), tickets: [standardTicket(900, 60)] },
  { id: 'e20', title: 'Пятничный рок', venue: 'lipetsk-tube', artists: ['chernozem'], genres: ['rock', 'live'], date: day(8), time: '21:00', description: 'Воронежский инди-рок в гостях у Трубы: полный электрический сет.', photo: ph('rock,guitar', 423), tickets: [standardTicket(800, 150), tableTicket(4000)] },
  { id: 'e21', title: 'DJ Steel: Сталь', venue: 'lipetsk-sky', artists: ['dj-steel'], genres: ['electronic'], date: day(7), time: '22:00', description: 'Презентация альбома «Сталь»: индустриальное техно на закате и диско до утра.', photo: ph('dj,lights', 424), tickets: [standardTicket(1200), vipTicket(3500), tableTicket(12000, 5)] },
  { id: 'e22', title: 'Disco на крыше', venue: 'lipetsk-sky', artists: ['dj-steel'], genres: ['electronic', 'pop'], date: day(14), time: '20:00', description: 'Ню-диско и поп-хиты с видом на Нижний парк.', photo: ph('disco,party', 425), tickets: [standardTicket(1000), tableTicket(10000, 5)] },
  { id: 'e23', title: 'Салют', venue: 'lipetsk-salut', artists: [], genres: ['hiphop', 'electronic'], date: day(3), time: '22:00', description: 'Лайнап: WNBG, CINUZ, Artyom Makeev, Timis. Вход до 22:00 свободный, после 22:00 - 500 ₽.', photo: ph('nightclub', 426), posters: [LINEUP_POSTER], tickets: [standardTicket(500, 150)] },
  { id: 'e24', title: 'Бывшие', venue: 'lipetsk-salut', artists: [], genres: ['pop', 'electronic'], date: day(4), time: '22:00', description: 'Тематическая вечеринка «Бывшие». За пультом MIRA и MAKEEV.', photo: '/posters/lineup-cringe.jpg', posters: ['/posters/lineup-cringe.jpg'], tickets: [standardTicket(500, 150)] },
  { id: 'e25', title: 'Ночь резидентов', venue: 'lipetsk-salut', artists: [], genres: ['hiphop', 'electronic'], date: day(5), time: '23:00', description: 'Ночь хип-хопа и электронной музыки от резидентов «Салюта».', photo: lineupPoster, tickets: [standardTicket(500, 150)] },
  // Прошедшие события - для истории и профилей групп
  { id: 'p1', title: 'Orange Sunset - летний open-air', venue: 'garage-hall', artists: ['orange-sunset'], genres: ['indie'], date: day(-21), time: '19:00', description: 'Летний концерт во дворе площадки.', photo: ph('openair', 417), tickets: [standardTicket(1800, 0)] },
  { id: 'p2', title: 'Blue Note Trio: Monk Tribute', venue: 'red-velvet', artists: ['blue-note-trio'], genres: ['jazz'], date: day(-12), time: '21:00', description: 'Вечер музыки Телониуса Монка.', photo: ph('jazz,club', 418), tickets: [standardTicket(800, 0)] },
  { id: 'p3', title: 'KINETIC b2b Residents', venue: 'bass-cave', artists: ['kinetic'], genres: ['electronic'], date: day(-8), time: '23:00', description: 'Ночь резидентов.', photo: ph('dj,crowd', 419), tickets: [standardTicket(1000, 0)] },
  // Выступления вымышленных DJ-объединений на существующих демоплощадках.
  ...[
    { slug: 'signal', name: 'Сигнал', venue: 'neon-lounge', genres: ['electronic'] as EventItem['genres'] },
    { slug: 'signal', name: 'Сигнал', venue: 'garage-hall', genres: ['electronic'] as EventItem['genres'] },
    { slug: 'volna', name: 'Волна', venue: 'red-velvet', genres: ['electronic', 'pop'] as EventItem['genres'] },
    { slug: 'ritm', name: 'Ритм', venue: 'garage-hall', genres: ['hiphop', 'electronic'] as EventItem['genres'] },
    { slug: 'teply-zvuk', name: 'Тёплый звук', venue: 'fonarik', genres: ['jazz', 'electronic'] as EventItem['genres'] },
  ].map((show, index): EventItem => ({
    id: `collective-${show.slug}-${index}`, title: `${show.name}: ночь вместе`, venue: show.venue,
    collectives: [show.slug], artists: [], genres: show.genres, date: day(2 + index * 3), time: '22:00',
    description: `DJ-сеты объединения «${show.name}»: резиденты, совместные выступления и музыка до утра.`,
    photo: ph('dj', index), tickets: [standardTicket(800 + index * 200)],
  })),
  ...moscowFiller(),
]

fillVenueSchedules()

// Ближайшие события с афишами у 90% площадок каждого города.
// Существующие события сохраняем; оставшиеся 10% нужны для пустого состояния.
function fillVenueSchedules() {
  const scheduledVenueSlugs = new Set(events.filter(event => event.date >= day(0)).map(event => event.venue))
  const shows: Record<EventItem['genres'][number], string[]> = {
    classical: ['Вечер при свечах', 'Неоклассика: фортепианный концерт', 'Камерный струнный вечер'],
    electronic: ['Ночь резидентов', 'Midnight Rave Party', 'Deep House: закатный сет'],
    pop: ['Pop Hits Party', 'Disco Weekend', 'Танцы до утра'],
    rock: ['Рок-каверы: лучшие хиты', 'Гитарный вечер', 'Rock Live Session'],
    jazz: ['Jazz Night', 'Джазовый квартет', 'Swing & Cocktails'],
    live: ['Живая сцена', 'Акустический вечер', 'Вечер живой музыки'],
    hiphop: ['Hip-Hop Night', 'Биты и рифмы', 'Urban Sounds'],
    indie: ['Indie Showcase', 'Новая инди-сцена', 'Акустика: тёплый звук'],
    blues: ['Blues Evening', 'Блюзовый джем', 'Rhythm & Blues'],
    open: ['Открытый микрофон', 'Свободная сцена', 'Музыкальный джем'],
  }

  for (const city of new Set(venues.map(venue => venue.city))) {
    const localVenues = venues.filter(venue => venue.city === city)
    const missingVenueCount = Math.max(0, Math.ceil(localVenues.length * 0.9) - localVenues.filter(venue => scheduledVenueSlugs.has(venue.slug)).length)
    const candidateVenues = localVenues.filter(venue => !scheduledVenueSlugs.has(venue.slug))
    // Равномерно выбираем площадки по каталогу, чтобы покрыть разные форматы.
    const selectedVenues = candidateVenues.filter((_, index) => Math.floor((index + 1) * missingVenueCount / candidateVenues.length) > Math.floor(index * missingVenueCount / candidateVenues.length))

    for (const venue of selectedVenues) {
      const seed = venues.indexOf(venue)
      const eventCount = 2 + seed % 3
      for (let i = 0; i < eventCount; i++) {
        const genre = venue.genres[i % venue.genres.length] ?? 'live'
        const title = shows[genre][(seed + i) % shows[genre].length]!
        const image = demoPosters[(seed + i) % demoPosters.length]!
        events.push({
          id: `venue-${venue.slug}-${i + 1}`,
          title,
          venue: venue.slug,
          artists: [],
          genres: [genre],
          date: day(1 + seed % 5 + i * 6),
          time: venue.format === 'club' ? '23:00' : ['19:00', '20:00', '21:00'][(seed + i) % 3]!,
          description: `${title} в «${venue.name}». ${venue.format === 'club' ? 'DJ-сеты резидентов, танцпол и музыка до утра.' : 'Музыкальный вечер, любимые композиции и специальная программа.'}`,
          photo: image,
          // Последнее событие площадки оставляем с текстовой афишей.
          posters: i === eventCount - 1 ? undefined : Array.from({ length: 2 + (seed + i) % 2 }, (_, index) => demoPosters[(seed + i + index) % demoPosters.length]!),
          tickets: [standardTicket(500 + (seed % 7) * 200, 60 + seed % 8 * 20)],
        })
      }
    }
  }
}

// Демо: плотная московская афиша (8–14 событий в день на 3 недели), чтобы проверить большие списки
function moscowFiller(): EventItem[] {
  const venues = ['red-velvet', 'garage-hall', 'neon-lounge', 'dubliner', 'philharmonia-bar']
  const shows: [string, EventItem['genres']][] = [
    ['Open Mic', ['live']], ['Jazz Jam', ['jazz', 'live']], ['Rock Covers', ['rock']], ['Deep House Night', ['electronic']],
    ['Pop Hits Party', ['pop']], ['Indie Showcase', ['indie']], ['Hip-Hop Cypher', ['hiphop']], ['Blues Evening', ['blues']],
    ['Струнный квартет', ['classical']], ['Акустический вечер', ['live', 'indie']], ['Soul & Funk', ['jazz', 'pop']], ['Techno Rave', ['electronic']],
    ['Панк-рок марафон', ['rock']], ['Lo-Fi Session', ['electronic', 'indie']], ['Караоке-вечеринка', ['pop', 'live']], ['Свинг-танцы', ['jazz']],
  ]
  const times = ['18:00', '19:00', '19:30', '20:00', '20:30', '21:00', '22:00', '23:00']
  const generatedEvents: EventItem[] = []
  for (let dayOffset = 0; dayOffset < 21; dayOffset++) {
    const eventCount = 8 + ((dayOffset * 5) % 7)
    for (let i = 0; i < eventCount; i++) {
      const eventSeed = dayOffset * 16 + i
      const [title, genres] = shows[(dayOffset * 3 + i) % shows.length]!
      generatedEvents.push({
        id: `m${eventSeed}`,
        title,
        venue: venues[(dayOffset + i) % venues.length]!,
        artists: [],
        genres,
        date: day(dayOffset),
        time: times[(i * 3 + dayOffset) % times.length]!,
        description: 'Демо-событие для проверки длинной афиши.',
        photo: ph(`${genres[0]},concert`, 500 + eventSeed),
        posters: eventSeed % 3 === 0 ? undefined : [demoPosters[eventSeed % demoPosters.length]!],
        tickets: [standardTicket(500 + ((eventSeed * 300) % 2500))],
      })
    }
  }
  return generatedEvents
}

export const getEvent = (id: string) => events.find(e => e.id === id)
