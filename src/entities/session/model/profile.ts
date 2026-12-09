import { digest } from 'ohash'

export const demoProfileId = (email: string) => digest(`joined:profile:${email.trim().toLowerCase()}`)

export const userProfilePath = (id?: string) => id ? `/profile/${encodeURIComponent(id)}` : '/profile'
