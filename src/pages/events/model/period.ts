import { addDays, isWeekend, todayISO } from '@shared/lib'

export const eventPeriods = [
  { id: 'today', name: 'Сегодня' },
  { id: 'tomorrow', name: 'Завтра' },
  { id: 'weekend', name: 'Выходные' },
  { id: 'week', name: 'Неделя' },
  { id: 'month', name: 'Месяц' },
] as const

export type EventPeriod = (typeof eventPeriods)[number]['id'] | ''

const DAYS_IN_WEEK = 7
const MONTH_WINDOW_DAYS = 31

export const matchesEventPeriod = (date: string, period: EventPeriod) => {
  const today = todayISO()
  switch (period) {
    case 'today':
      return date === today
    case 'tomorrow':
      return date === addDays(today, 1)
    case 'weekend':
      return date <= addDays(today, DAYS_IN_WEEK) && isWeekend(date)
    case 'week':
      return date <= addDays(today, DAYS_IN_WEEK)
    case 'month':
      return date <= addDays(today, MONTH_WINDOW_DAYS)
    default:
      return true
  }
}
