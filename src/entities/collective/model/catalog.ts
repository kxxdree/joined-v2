import { genres } from '@shared/config'
import { isEmail } from '@shared/lib'
import { collectives as initialCollectives, getCollective as getInitialCollective } from './collectives'
import type { Collective } from './types'

const storageKey = (slug: string) => `joined_collective_v1:${slug}`
const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string' && !!value.trim()

export const isCollectiveLink = (value: unknown) => {
  if (typeof value !== 'string' || !/^https:\/\//i.test(value)) return false
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

const isImage = (value: unknown) =>
  typeof value === 'string' && (isCollectiveLink(value) || /^\/(?!\/)/.test(value) || value.startsWith('data:image/jpeg;base64,'))

const isCollective = (value: unknown, slug: string): value is Collective => {
  if (!isRecord(value) || value.slug !== slug || ![value.name, value.city, value.short, value.description].every(isText)) return false
  if (!Array.isArray(value.genres) || !value.genres.length || !value.genres.every(id => genres.some(genre => genre.id === id))) return false
  if (!isImage(value.photo) || !Array.isArray(value.gallery) || !value.gallery.every(isImage)) return false
  if (!Array.isArray(value.members) || !value.members.every(member =>
    isRecord(member) && isText(member.name) && (member.instagram === undefined || isCollectiveLink(member.instagram)),
  )) return false
  return isRecord(value.contacts)
    && (value.contacts.email === undefined || typeof value.contacts.email === 'string' && isEmail(value.contacts.email))
    && (value.contacts.telegram === undefined || isCollectiveLink(value.contacts.telegram))
    && (value.contacts.vk === undefined || isCollectiveLink(value.contacts.vk))
}

export const useCollectiveCatalog = () => {
  const overrides = useState<Record<string, Collective>>('collective-catalog-overrides', () => ({}))
  const ready = useState('collective-catalog-ready', () => false)
  const storageError = useState('collective-catalog-storage-error', () => false)
  const getCollective = (slug: string) => {
    const initial = getInitialCollective(slug)
    if (initial) return overrides.value[slug] ?? initial
  }
  const collectives = computed(() => initialCollectives.map(collective => overrides.value[collective.slug] ?? collective))

  const restore = () => {
    for (const { slug } of initialCollectives) {
      try {
        const stored = localStorage.getItem(storageKey(slug))
        if (!stored) continue
        const content: unknown = JSON.parse(stored)
        if (isCollective(content, slug)) overrides.value[slug] = content
        else storageError.value = true
      } catch {
        storageError.value = true
      }
    }
    ready.value = true
  }

  const save = (collective: Collective) => {
    if (!getInitialCollective(collective.slug) || !isCollective(collective, collective.slug)) throw new Error('Invalid collective')
    localStorage.setItem(storageKey(collective.slug), JSON.stringify(collective))
    overrides.value[collective.slug] = collective
  }

  return { collectives, getCollective, ready, storageError, restore, save }
}
