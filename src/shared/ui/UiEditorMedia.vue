<script setup lang="ts">
import type { Ref } from 'vue'
import UiIcon from './UiIcon.vue'
import UiLightbox from './UiLightbox.vue'

const props = defineProps<{ label: string; single?: boolean; gallery?: boolean; pages?: boolean }>()
const images = defineModel<string[]>({ required: true })

const pendingUploads = inject<Ref<number>>('editor-upload-count', ref(0))
const input = ref<HTMLInputElement>()
const grid = ref<HTMLOListElement>()
const coverPreview = ref<HTMLButtonElement>()
const undoButton = ref<HTMLButtonElement>()
const preview = ref<number | null>(null)
const helpId = useId()
const errors = ref<string[]>([])
const unavailable = reactive(new Set<string>())
const progress = ref<{ processed: number; total: number }>()
const announcement = ref('')
const removed = ref<{ src: string; index: number }>()
const isUploading = computed(() => !!progress.value)
const fileDragDepth = ref(0)
const draggedIndex = ref<number>()
const dropIndex = ref<number>()
const isFileDrag = (event: DragEvent) => !!event.dataTransfer?.types.includes('Files')
const itemLabel = (index: number) => props.single ? 'Обложка' : `${props.pages ? 'Страница' : 'Фото'} ${index + 1}`

const cards = computed(() => {
  const occurrences = new Map<string, number>()
  return images.value.map((src) => {
    const occurrence = (occurrences.get(src) ?? 0) + 1
    occurrences.set(src, occurrence)
    return { src, key: `${occurrence}:${src}` }
  })
})

const moveImage = async (from: number, to: number, event?: MouseEvent) => {
  if (from === to || to < 0 || to >= images.value.length) return
  const reordered = [...images.value]
  const [moved] = reordered.splice(from, 1)
  if (moved === undefined) return
  reordered.splice(to, 0, moved)
  images.value = reordered
  announcement.value = `Позиция ${from + 1} перемещена на ${to + 1}`
  if (event?.detail === 0) {
    await nextTick()
    const buttons = grid.value?.children[to]?.querySelectorAll<HTMLButtonElement>('.media-reorder-buttons button')
    buttons?.[to < from ? 0 : 1]?.focus({ preventScroll: true })
  }
}

const removeImage = async (index: number, event: MouseEvent) => {
  const [src] = images.value.slice(index, index + 1)
  if (src === undefined) return
  removed.value = { src, index }
  images.value = images.value.filter((_, position) => position !== index)
  if (event.detail === 0) {
    await nextTick()
    undoButton.value?.focus()
  }
}

const restoreImage = async (event: MouseEvent) => {
  if (!removed.value) return
  const { src, index } = removed.value
  const restored = [...images.value]
  const position = Math.min(index, restored.length)
  restored.splice(position, 0, src)
  images.value = props.single ? [src] : restored
  removed.value = undefined
  announcement.value = 'Изображение восстановлено'
  if (event.detail === 0) {
    await nextTick()
    const restoredButton = props.single ? coverPreview.value : grid.value?.children[position]?.querySelector('button')
    restoredButton?.focus()
  }
}

const startReorder = (event: DragEvent, index: number) => {
  if (!event.dataTransfer) return
  const card = grid.value?.children[index]
  if (card) event.dataTransfer.setDragImage(card, card.clientWidth / 2, card.clientHeight / 2)
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', String(index + 1))
  draggedIndex.value = index
}

const markDrop = (event: DragEvent, index: number) => {
  if (draggedIndex.value === undefined || !event.dataTransfer) return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
  dropIndex.value = index
}

const clearReorder = () => {
  draggedIndex.value = undefined
  dropIndex.value = undefined
}

const dropCard = (event: DragEvent, index: number) => {
  if (draggedIndex.value === undefined) return
  event.preventDefault()
  moveImage(draggedIndex.value, index)
  clearReorder()
}

const highlightUpload = (event: DragEvent) => {
  if (!isFileDrag(event)) return
  event.preventDefault()
  fileDragDepth.value++
}

const unhighlightUpload = (event: DragEvent) => {
  if (isFileDrag(event)) fileDragDepth.value = Math.max(0, fileDragDepth.value - 1)
}

const allowFileDrop = (event: DragEvent) => {
  if (!isFileDrag(event) || !event.dataTransfer) return
  event.preventDefault()
  event.dataTransfer.dropEffect = isUploading.value ? 'none' : 'copy'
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

const uploadImages = async (files: File[]) => {
  if (!files.length || isUploading.value) return
  const batch = props.single ? files.slice(0, 1) : files
  errors.value = []
  announcement.value = ''
  progress.value = { processed: 0, total: batch.length }
  pendingUploads.value++
  const uploaded: string[] = []
  try {
    for (const file of batch) {
      try {
        uploaded.push(await readImage(file))
      } catch (cause) {
        errors.value.push(cause instanceof Error ? cause.message : `${file.name}: не удалось добавить изображение.`)
      }
      progress.value.processed++
    }
    if (uploaded.length) {
      images.value = props.single ? uploaded : [...images.value, ...uploaded]
      if (props.single) removed.value = undefined
      announcement.value = props.single ? 'Обложка обновлена' : `Добавлено файлов: ${uploaded.length}`
    }
  } finally {
    progress.value = undefined
    pendingUploads.value--
  }
}

const chooseFiles = (event: Event) => {
  const control = event.target as HTMLInputElement
  const files = Array.from(control.files ?? [])
  control.value = ''
  void uploadImages(files)
}

const dropFiles = (event: DragEvent) => {
  if (!isFileDrag(event)) return
  event.preventDefault()
  fileDragDepth.value = 0
  const files = Array.from(event.dataTransfer?.files ?? [])
  if (props.single && files.length > 1 && !isUploading.value) {
    errors.value = ['Перетащите один файл для обложки.']
    return
  }
  void uploadImages(files)
}
</script>

<template>
  <div
    class="media-editor space-y-3"
    @dragenter="highlightUpload"
    @dragleave="unhighlightUpload"
    @dragover="allowFileDrop"
    @drop="dropFiles"
  >
    <input
      ref="input"
      hidden
      type="file"
      accept="image/jpeg,image/png,image/webp"
      :multiple="!single"
      :disabled="isUploading"
      @change="chooseFiles"
    />

    <button
      v-if="!single || !images.length"
      type="button"
      class="media-upload"
      :class="{ 'is-file-target': fileDragDepth }"
      :aria-label="`${label} — ${single ? 'загрузить обложку' : pages ? 'добавить страницы' : 'добавить фото'}`"
      :aria-describedby="helpId"
      :aria-disabled="isUploading"
      @click="!isUploading && input?.click()"
    >
      <span class="media-upload-icon"><UiIcon :name="pages ? 'list' : 'image'" :size="24" /></span>
      <span class="min-w-0 flex-1 text-left">
        <span class="block text-sm font-semibold text-white">
          {{ isUploading ? 'Обрабатываем файлы…' : single ? 'Добавьте обложку' : pages ? 'Загрузите страницы меню' : 'Загрузите фотографии' }}
        </span>
        <span :id="helpId" class="mt-1 block text-xs leading-relaxed text-muted">
          JPG, PNG, WebP · до 10 МБ {{ single ? '' : 'на файл' }}
        </span>
        <span class="media-drop-hint mt-1 text-xs text-muted">{{ single ? 'Перетащите файл сюда' : 'Можно перетащить сразу несколько файлов' }}</span>
      </span>
      <span class="media-action">
        <UiIcon name="plus" :size="17" />
        Выбрать {{ single ? 'файл' : 'файлы' }}
      </span>
    </button>

    <div
      v-if="single && images[0]"
      class="media-cover"
      :class="{ 'is-file-target': fileDragDepth }"
    >
      <button
        ref="coverPreview"
        type="button"
        class="media-photo media-cover-preview"
        :aria-label="`${unavailable.has(images[0]) ? 'Изображение недоступно' : 'Открыть превью'} — ${label}`"
        :disabled="unavailable.has(images[0])"
        @click="preview = 0"
      >
        <img :key="images[0]" :src="images[0]" alt="" loading="lazy" decoding="async" draggable="false" @error="unavailable.add(images[0])" @load="unavailable.delete(images[0])" />
        <span v-if="unavailable.has(images[0])" class="media-unavailable"><UiIcon name="image" :size="22" />Фото недоступно</span>
        <span v-else class="media-preview-icon"><UiIcon name="eye" :size="19" /></span>
      </button>
      <div class="media-cover-actions">
        <button
          type="button"
          class="media-action size-11 p-0!"
          aria-label="Заменить обложку"
          title="Заменить обложку"
          :disabled="isUploading"
          :aria-describedby="helpId"
          @click="input?.click()"
        >
          <UiIcon name="refresh" :size="17" />
        </button>
        <button type="button" class="media-overlay-button" aria-label="Удалить обложку" :disabled="isUploading" @click="removeImage(0, $event)">
          <UiIcon name="trash" :size="17" />
        </button>
      </div>
    </div>
    <p v-if="single && images.length" :id="helpId" class="text-xs text-muted">JPG, PNG, WebP · до 10 МБ</p>

    <div v-if="progress" class="media-progress" role="status">
      <span>Обработка файлов</span>
      <span class="tabular-nums">{{ progress.processed }} из {{ progress.total }}</span>
      <progress :value="progress.processed" :max="progress.total" aria-label="Обработка файлов" />
    </div>
    <div v-if="errors.length" role="alert" class="glass-error px-4 py-3 text-sm">
      <p class="font-semibold">Проверьте файлы</p>
      <ul class="mt-1 space-y-1 text-xs wrap-anywhere">
        <li v-for="(error, index) in errors" :key="index">{{ error }}</li>
      </ul>
    </div>
    <p role="status" class="sr-only">{{ announcement }}</p>

    <template v-if="!single && images.length">
      <ol ref="grid" :aria-label="label" class="media-grid" :class="{ 'media-grid--stacked': gallery || pages }">
        <li
          v-for="(card, index) in cards"
          :key="card.key"
          class="media-card"
          :class="{ 'is-dragging': draggedIndex === index, 'is-drop-target': dropIndex === index && draggedIndex !== index }"
          @dragover="markDrop($event, index)"
          @drop="dropCard($event, index)"
        >
          <button
            type="button"
            class="media-photo media-card-preview"
            :class="{ 'media-card-preview--gallery': gallery, 'media-card-preview--page': pages }"
            :aria-label="`${unavailable.has(card.src) ? 'Изображение недоступно' : 'Открыть превью'} — ${itemLabel(index)}`"
            :disabled="unavailable.has(card.src)"
            draggable="false"
            @click="preview = index"
          >
            <img :src="card.src" alt="" loading="lazy" decoding="async" draggable="false" @error="unavailable.add(card.src)" @load="unavailable.delete(card.src)" />
            <span v-if="unavailable.has(card.src)" class="media-unavailable"><UiIcon name="image" :size="22" />Фото недоступно</span>
            <span v-else-if="!gallery && !pages" class="media-preview-icon"><UiIcon name="eye" :size="18" /></span>
          </button>
          <span class="media-position" :title="itemLabel(index)">{{ index + 1 }}</span>
          <button type="button" class="media-overlay-button media-remove" :aria-label="`Удалить — ${itemLabel(index)}`" @click="removeImage(index, $event)">
            <UiIcon name="trash" :size="16" :class="{ 'text-accent-text': !gallery && !pages }" />
          </button>
          <div v-if="images.length > 1" class="media-card-actions" :class="{ 'media-card-actions--overlay': gallery || pages }">
            <span
              class="media-grip"
              draggable="true"
              aria-hidden="true"
              title="Перетащить карточку"
              @dragstart="startReorder($event, index)"
              @dragend="clearReorder"
            ><UiIcon name="grip" :size="18" /></span>
            <div class="media-reorder-buttons">
              <button type="button" :aria-disabled="index === 0" :aria-label="`Переместить раньше — ${itemLabel(index)}`" @click="moveImage(index, index - 1, $event)">
                <UiIcon name="arrow-right" class="rotate-180" :size="16" />
              </button>
              <button type="button" :aria-disabled="index === images.length - 1" :aria-label="`Переместить позже — ${itemLabel(index)}`" @click="moveImage(index, index + 1, $event)">
                <UiIcon name="arrow-right" :size="16" />
              </button>
            </div>
          </div>
        </li>
      </ol>
    </template>

    <div v-if="removed" class="media-undo">
      <p role="status">{{ single ? 'Обложка удалена' : pages ? 'Страница удалена' : 'Фото удалено' }}</p>
      <button ref="undoButton" type="button" class="min-h-11 rounded-lg px-3 font-semibold hover:bg-white/10" @click="restoreImage">
        Отменить
      </button>
    </div>

    <UiLightbox v-model="preview" :photos="images" :alt="itemLabel" :label="label" contain />
  </div>
</template>

<style scoped>
.media-editor {
  container-type: inline-size;
}

.media-upload {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: clamp(14px, 3cqw, 24px);
  border: 1px dashed color-mix(in srgb, var(--color-accent-text) 40%, transparent);
  border-radius: 16px;
  background: linear-gradient(110deg, color-mix(in srgb, var(--color-accent-text) 8%, transparent), rgb(255 255 255 / 3%) 70%);
  text-align: left;
  transition: background-color 160ms ease, border-color 160ms ease;
}

.media-upload:hover:not([aria-disabled='true']),
.media-upload.is-file-target {
  border-color: var(--color-accent-text);
  background-color: color-mix(in srgb, var(--color-accent-text) 10%, transparent);
}

.media-upload[aria-disabled='true'] {
  cursor: wait;
}

.media-upload-icon {
  display: grid;
  width: clamp(40px, 10cqw, 52px);
  aspect-ratio: 1;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--color-accent-text) 18%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, var(--color-accent-text) 10%, transparent);
  color: var(--color-accent-text);
}

.media-action {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 10px;
  background: var(--color-soft);
  color: var(--color-ink);
  font-size: 0.875rem;
  font-weight: 650;
  line-height: 1.25;
  transition: background-color 160ms ease;
}

.media-upload .media-action {
  grid-column: 1 / -1;
}

.media-upload:hover:not([aria-disabled='true']) .media-action,
button.media-action:hover:not(:disabled) {
  background: white;
}

.media-upload[aria-disabled='true'] .media-action,
.media-action:disabled {
  opacity: 0.55;
}

.media-cover,
.media-card {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 14px;
  background: var(--glass-control);
}

.media-cover {
  border-radius: 16px;
}

.media-cover.is-file-target,
.media-card.is-drop-target {
  outline: 2px solid rgb(255 255 255 / 65%);
  outline-offset: 2px;
}

.media-card.is-dragging {
  opacity: 0.48;
}

.media-photo {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  background: var(--glass-input);
  cursor: pointer;
}

.media-photo:focus-visible {
  z-index: 1;
  outline-offset: -3px;
}

.media-photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.media-photo:disabled {
  cursor: default;
}

.media-photo:disabled img {
  visibility: hidden;
}

.media-unavailable {
  position: absolute;
  inset: 0;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 6px;
  padding: 8px;
  color: var(--color-muted);
  font-size: 0.75rem;
  text-align: center;
}

.media-cover-preview {
  height: clamp(168px, 26cqw, 240px);
}

.media-cover-preview img,
.media-card-preview--gallery img {
  object-fit: cover;
}

.media-cover-preview::after {
  position: absolute;
  inset: auto 0 0;
  height: 55%;
  background: linear-gradient(transparent, rgb(0 0 0 / 68%));
  content: '';
}

.media-cover-actions {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 2;
  display: flex;
  gap: 8px;
}

.media-cover-preview .media-preview-icon {
  top: 12px;
  left: 12px;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(8px, 2cqw, 16px);
  margin: 0;
  padding: 0;
  list-style: none;
}

.media-card-preview {
  aspect-ratio: 1;
}

.media-card-preview--page {
  aspect-ratio: 4 / 5;
}

.media-card-preview--page img {
  padding: 5px;
}

.media-preview-icon,
.media-overlay-button,
.media-position {
  display: grid;
  place-items: center;
  background: rgb(var(--glass-neutral-channels) / var(--glass-opacity-raised));
  color: white;
}

.media-preview-icon {
  position: absolute;
  bottom: 8px;
  left: 8px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
}

.media-cover-preview .media-preview-icon {
  width: 36px;
  height: 36px;
}

.media-position {
  position: absolute;
  top: 6px;
  left: 6px;
  z-index: 2;
  min-width: 26px;
  height: 24px;
  padding-inline: 5px;
  border-radius: 7px;
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.media-overlay-button {
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 10px;
}

.media-overlay-button:hover:not(:disabled) {
  background: var(--glass-control-hover);
}

.media-overlay-button:disabled {
  opacity: 0.5;
}

.media-remove {
  position: absolute;
  top: 5px;
  right: 5px;
  z-index: 2;
}

.media-card-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.media-reorder-buttons {
  display: flex;
  justify-content: space-around;
  flex: 1;
}

.media-reorder-buttons button {
  display: grid;
  flex: 1;
  min-width: 0;
  min-height: 44px;
  place-items: center;
  color: var(--color-soft);
}

.media-reorder-buttons button:focus-visible {
  outline-offset: -3px;
}

.media-reorder-buttons button[aria-disabled='true'] {
  opacity: 0.3;
  cursor: default;
}

.media-reorder-buttons button:hover:not([aria-disabled='true']) {
  background: rgb(255 255 255 / 8%);
}

.media-card-actions--overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
}

.media-card-actions--overlay .media-reorder-buttons,
.media-card-actions--overlay .media-grip {
  position: absolute;
  border-radius: 10px;
  background: rgb(var(--glass-neutral-channels) / var(--glass-opacity-raised));
  pointer-events: auto;
}

.media-card-actions--overlay .media-reorder-buttons {
  right: 5px;
  bottom: 5px;
}

.media-card-actions--overlay .media-reorder-buttons button {
  min-width: 44px;
  border-radius: 10px;
}

.media-card-actions--overlay .media-grip {
  bottom: 5px;
  left: 5px;
  width: 36px;
}

.media-grip,
.media-drop-hint {
  display: none;
}

.media-progress {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 6px 12px;
  color: var(--color-muted);
  font-size: 0.75rem;
}

.media-progress progress {
  grid-column: 1 / -1;
  width: 100%;
  height: 5px;
  accent-color: var(--color-muted);
}

.media-undo {
  position: sticky;
  bottom: max(12px, env(safe-area-inset-bottom));
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 8px;
  padding: 3px 6px 3px 14px;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--glass-control);
  color: var(--color-soft);
  font-size: 0.875rem;
}

@container (min-width: 30rem) {
  .media-upload {
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 16px;
  }

  .media-upload .media-action {
    grid-column: auto;
  }

  .media-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (width < 40rem) {
  .media-grid--stacked {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (hover: hover) and (pointer: fine) {
  .media-drop-hint {
    display: block;
  }

  .media-touch-hint {
    display: none;
  }

  .media-grip {
    display: grid;
    flex: 0 0 36px;
    min-height: 44px;
    place-items: center;
    color: var(--color-muted);
    cursor: grab;
  }

  .media-grip:hover {
    color: white;
  }

  .media-grip:active {
    cursor: grabbing;
  }

  .media-preview-icon {
    opacity: 0.65;
    transition: opacity 160ms ease;
  }

  .media-photo:hover .media-preview-icon,
  .media-photo:focus-visible .media-preview-icon {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .media-upload,
  .media-action,
  .media-preview-icon {
    transition: none;
  }
}
</style>
