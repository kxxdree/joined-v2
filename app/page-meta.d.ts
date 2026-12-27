import type { Role } from '@entities/session'

declare module '#app' {
  interface PageMeta {
    roles?: Role[]
  }
}

export {}
