import { todayISO } from '@shared/lib'
import type { EventItem } from '../model/types'

export const isUpcoming = (event: EventItem) => event.date >= todayISO()

export const byDateTime = (a: EventItem, b: EventItem) => (a.date + a.time).localeCompare(b.date + b.time)
