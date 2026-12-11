<script setup lang="ts">
import { useToast } from '@shared/lib'
import { UiIcon } from '@shared/ui'

const props = defineProps<{ title: string }>()
const { push } = useToast()

const share = async () => {
  const url = window.location.href
  try {
    if (navigator.share) await navigator.share({ title: props.title, url })
    else {
      await navigator.clipboard.writeText(url)
      push('Ссылка скопирована')
    }
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'AbortError')) push('Не удалось поделиться ссылкой', 'error')
  }
}
</script>

<template>
  <button type="button" class="btn-icon size-12" aria-label="Поделиться" @click="share">
    <UiIcon name="share" />
  </button>
</template>
