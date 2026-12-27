import { isPhone } from './media'

export const useResponsivePopup = (shouldUseModal?: () => boolean) => {
  const root = useTemplateRef<HTMLElement>('root')
  const open = ref(false)
  const isSheet = ref(false)

  const toggle = () => {
    isSheet.value = (shouldUseModal?.() ?? false) || isPhone()
    open.value = !open.value
  }

  const onDocumentClick = (event: MouseEvent) => {
    // Модальное окно телепортируется за пределы корневого элемента.
    if (!isSheet.value && event.target instanceof Node && root.value && !root.value.contains(event.target)) open.value = false
  }

  onMounted(() => document.addEventListener('click', onDocumentClick))
  onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))

  return { open, isSheet, toggle }
}
