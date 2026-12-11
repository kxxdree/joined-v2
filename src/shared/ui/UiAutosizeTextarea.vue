<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ placeholder?: string }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <span class="grid min-w-0">
    <span aria-hidden="true" class="field invisible col-start-1 row-start-1 min-h-11 whitespace-pre-wrap wrap-anywhere">{{ (model || placeholder || '') + ' ' }}</span>
    <textarea
      v-bind="$attrs"
      v-model="model"
      rows="1"
      class="field col-start-1 row-start-1 min-h-11 resize-none! overflow-hidden whitespace-pre-wrap wrap-anywhere"
      :placeholder="placeholder"
    />
  </span>
</template>
