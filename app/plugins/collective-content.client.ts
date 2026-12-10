import { useCollectiveCatalog } from '@entities/collective'

export default defineNuxtPlugin(() => {
  const { restore } = useCollectiveCatalog()
  onNuxtReady(restore)
})
