<script setup lang="ts">
import type { Ref } from 'vue'
import { UiIcon } from '@shared/ui'

const props = withDefaults(defineProps<{ label: string; single?: boolean }>(), { single: false })
const images = defineModel<string[]>({ required: true })

const pendingUploads = inject<Ref<number>>('venue-editor-upload-count', ref(0))
const error = ref('')
const isUploading = ref(false)

const moveImage = (index: number, direction: number) => {
  const reordered = [...images.value]
  const target = index + direction
  if (target < 0 || target >= reordered.length) return
  ;[reordered[index], reordered[target]] = [reordered[target]!, reordered[index]!]
  images.value = reordered
}

const readImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      reject(new Error(`${file.name}: нужен JPG, PNG или WebP до 10 МБ.`))
      return
    }
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      try {
        const scale = Math.min(1, 2000 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Не удалось обработать изображение.')
        context.fillStyle = '#fff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      } catch {
        reject(new Error(`${file.name}: не удалось обработать изображение.`))
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error(`${file.name}: файл повреждён или не поддерживается.`))
    }
    image.src = url
  })

const uploadImages = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  if (!files.length) return
  isUploading.value = true
  pendingUploads.value++
  error.value = ''
  const uploaded: string[] = []
  try {
    for (const file of props.single ? files.slice(0, 1) : files) uploaded.push(await readImage(file))
    images.value = props.single ? uploaded : [...images.value, ...uploaded]
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Не удалось загрузить фотографии. Попробуйте ещё раз.'
  } finally {
    isUploading.value = false
    pendingUploads.value--
    input.value = ''
  }
}
</script>

<template>
  <div class="space-y-3">
    <div v-if="images.length" class="grid gap-3" :class="single ? 'grid-cols-1' : 'grid-cols-2 xl:grid-cols-3'">
      <div v-for="(image, index) in images" :key="`${index}-${image.slice(-30)}`" class="relative overflow-hidden rounded-xl bg-white/4">
        <div class="relative">
          <img
            :src="image"
            :alt="`${label}, изображение ${index + 1}`"
            class="w-full object-contain"
            :class="single ? 'h-44' : 'aspect-4/3 max-h-44'"
            loading="lazy"
          />
          <span v-if="!single" class="absolute top-2 left-2 rounded-md bg-black/70 px-2 py-1 text-xs text-white">{{ index + 1 }}</span>
        </div>

        <div v-if="!single" class="grid grid-cols-2 gap-1 p-1">
          <button
            type="button"
            class="btn-icon w-full!"
            :disabled="index === 0"
            :aria-label="`Фото ${index + 1}: раньше`"
            @click="moveImage(index, -1)"
          >
            <UiIcon name="arrow-right" class="rotate-180" :size="16" />
          </button>

          <button
            type="button"
            class="btn-icon w-full!"
            :disabled="index === images.length - 1"
            :aria-label="`Фото ${index + 1}: позже`"
            @click="moveImage(index, 1)"
          >
            <UiIcon name="arrow-right" :size="16" />
          </button>
        </div>

        <button
          type="button"
          class="btn-icon absolute! top-1 right-1 bg-black/70! text-accent-text!"
          :aria-label="`Удалить фото ${index + 1}`"
          @click="images = images.filter((_, imageIndex) => imageIndex !== index)"
        >
          <UiIcon name="trash" :size="16" />
        </button>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/4 p-3">
      <span class="flex items-center gap-2 text-xs text-muted">
        <UiIcon name="image" :size="18" class="shrink-0" />
        JPG, PNG, WebP · до 10 МБ
      </span>

      <label
        class="btn-dark relative min-h-11 px-4 py-2.5 text-sm focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-text"
        :class="isUploading ? 'opacity-50' : ''"
      >
        <UiIcon name="plus" :size="16" />
        {{ isUploading ? 'Загрузка…' : single && images.length ? 'Заменить фото' : 'Добавить фото' }}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          :multiple="!single"
          :disabled="isUploading"
          :aria-label="`${label}: загрузить фотографии`"
          class="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-wait"
          @change="uploadImages"
        />
      </label>
    </div>

    <p v-if="isUploading" role="status" class="text-sm text-muted">Обрабатываем фотографии…</p>
    <p v-if="error" role="alert" class="text-sm text-accent-text">{{ error }}</p>
  </div>
</template>
